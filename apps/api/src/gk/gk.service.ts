import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import type { AuthPayload } from "../auth/current-user";
import { AccessService } from "../access/access.service";
import { gkChapterReadable } from "../files/file-access.logic";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class GkService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: AccessService,
  ) {}

  async list(user: AuthPayload) {
    const rows = await this.prisma.gkChapter.findMany({
      where: user.role === "student" ? { publishedAt: { not: null } } : undefined,
      orderBy: { date: "desc" },
    });
    const hasLiveGrant = user.role === "student" ? await this.access.hasAnyLiveGrant(user.sub) : true;
    return rows
      .filter((row) => user.role !== "student" || gkChapterReadable(row, hasLiveGrant))
      .map((row) => this.present(row));
  }

  async get(user: AuthPayload, chapterId: string) {
    const row = await this.prisma.gkChapter.findUnique({ where: { id: chapterId } });
    if (!row) {
      throw new NotFoundException({ code: "NOT_FOUND", message: "Chapter not found." });
    }
    if (user.role === "student") {
      const hasLiveGrant = await this.access.hasAnyLiveGrant(user.sub);
      if (!gkChapterReadable(row, hasLiveGrant)) {
        throw new ForbiddenException({ code: "NO_ACCESS", message: "You do not have access to this chapter." });
      }
    }
    return this.present(row);
  }

  private present(row: {
    id: string;
    date: Date;
    title: string;
    pdfId: string | null;
    pages: number;
    tags: string[];
    audience: string;
    publishedAt: Date | null;
  }) {
    return {
      id: row.id,
      date: row.date.toISOString().slice(0, 10),
      title: row.title,
      pdfId: row.pdfId,
      pages: row.pages,
      tags: row.tags,
      audience: row.audience,
      publishedAt: row.publishedAt?.toISOString() ?? null,
    };
  }
}
