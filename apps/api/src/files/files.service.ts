import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { randomUUID } from "node:crypto";
import { AccessService } from "../access/access.service";
import type { AuthPayload } from "../auth/current-user";
import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";
import { gkChapterReadable, timelinePdfReleased } from "./file-access.logic";
import { FILE_URL_TTL_SECONDS, fileSignature, fileUrlValid, watermarkLabel } from "./signed-url.logic";
import { StorageService } from "./storage.service";
import { watermarkImage, watermarkPdf } from "./watermark";

const ALLOWED_MIME = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 20 * 1024 * 1024;

@Injectable()
export class FilesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly access: AccessService,
    private readonly audit: AuditService,
    private readonly config: ConfigService,
  ) {}

  async upload(actor: AuthPayload, file: Express.Multer.File | undefined) {
    if (!file) {
      throw new BadRequestException({ code: "VALIDATION", message: "Choose a PDF or image." });
    }
    if (!ALLOWED_MIME.has(file.mimetype)) {
      throw new BadRequestException({ code: "VALIDATION", message: "Only PDF, JPEG, PNG, and WebP files are allowed." });
    }
    if (file.size > MAX_BYTES) {
      throw new BadRequestException({ code: "VALIDATION", message: "File must be 20 MB or smaller." });
    }

    const id = randomUUID();
    const key = `${id}/${safeName(file.originalname)}`;
    await this.storage.put(key, file.buffer, file.mimetype);
    const row = await this.prisma.storedFile.create({
      data: { id, bucketKey: key, mime: file.mimetype },
    });
    await this.audit.write(actor.sub, "file.upload", row.id, undefined, {
      mime: row.mime,
    });
    return { id: row.id, mime: row.mime, createdAt: row.createdAt.toISOString() };
  }

  async issueUrl(user: AuthPayload, fileId: string, publicBase: string) {
    const file = await this.requireFile(fileId);
    await this.assertCanRead(user, file.id);
    const exp = Math.floor(Date.now() / 1000) + FILE_URL_TTL_SECONDS;
    const sig = fileSignature(file.id, user.sub, exp, this.secret());
    const url = `${publicBase}/files/${file.id}/content?uid=${encodeURIComponent(user.sub)}&exp=${exp}&sig=${sig}`;
    return { url, expiresAt: new Date(exp * 1000).toISOString(), mime: file.mime };
  }

  async readContent(fileId: string, userId: string, exp: number, signature: string) {
    if (!fileUrlValid(fileId, userId, exp, signature, this.secret(), Math.floor(Date.now() / 1000))) {
      throw new UnauthorizedException({ code: "UNAUTHORIZED", message: "This file link has expired." });
    }
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException({ code: "UNAUTHORIZED", message: "Sign in required." });
    }
    const file = await this.requireFile(fileId);
    await this.assertCanRead({ sub: user.id, role: user.role, sid: "" }, file.id);
    const original = await this.storage.get(file.bucketKey);
    if (user.role !== "student") {
      return { bytes: original, mime: file.mime ?? "application/octet-stream" };
    }
    const label = watermarkLabel(user.phone, new Date());
    if (file.mime === "application/pdf") {
      return { bytes: await watermarkPdf(original, label), mime: "application/pdf" };
    }
    if (file.mime?.startsWith("image/")) {
      return { bytes: await watermarkImage(original, label), mime: file.mime };
    }
    return { bytes: original, mime: file.mime ?? "application/octet-stream" };
  }

  private async requireFile(fileId: string) {
    const file = await this.prisma.storedFile.findUnique({ where: { id: fileId } });
    if (!file) {
      throw new NotFoundException({ code: "NOT_FOUND", message: "File not found." });
    }
    return file;
  }

  private async assertCanRead(user: AuthPayload, fileId: string) {
    if (user.role !== "student") return;

    const video = await this.prisma.video.findFirst({
      where: { pdfId: fileId },
      select: { courseId: true },
    });
    if (video) {
      await this.access.assertCourse(user.sub, video.courseId);
      return;
    }

    const notes = await this.prisma.timelineItem.findMany({
      where: { type: "pdf", refId: fileId },
      select: { courseId: true, visible: true, releaseAt: true },
    });
    if (notes.length) {
      const now = new Date();
      for (const note of notes) {
        if (!timelinePdfReleased(note, now)) continue;
        try {
          await this.access.assertCourse(user.sub, note.courseId);
          return;
        } catch {
          // Try the next course that uses this file.
        }
      }
      throw new ForbiddenException({
        code: "NO_ACCESS",
        message: "You do not have access to this file.",
      });
    }

    const gk = await this.prisma.gkChapter.findFirst({
      where: { pdfId: fileId },
      select: { publishedAt: true, audience: true },
    });
    if (gk) {
      const hasLiveGrant = await this.access.hasAnyLiveGrant(user.sub);
      if (gkChapterReadable(gk, hasLiveGrant)) return;
      throw new ForbiddenException({
        code: "NO_ACCESS",
        message: "You do not have access to this file.",
      });
    }

    throw new ForbiddenException({
      code: "NO_ACCESS",
      message: "You do not have access to this file.",
    });
  }

  private secret() {
    return this.config.get<string>("FILE_SIGNING_SECRET") || this.config.getOrThrow<string>("JWT_ACCESS_SECRET");
  }
}

function safeName(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
  return cleaned || "file";
}
