import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import type { AuthPayload } from "../auth/current-user";
import { AccessService } from "../access/access.service";
import { gkChapterReadable } from "../files/file-access.logic";
import { PrismaService } from "../prisma/prisma.service";

export type GkListFilters = {
  /** ISO month "YYYY-MM" to restrict to one month. */
  month?: string;
  /** Tag to filter by (a chapter must carry this tag). */
  tag?: string;
  /** Case-insensitive title/tag search. */
  q?: string;
};

/**
 * GK & Current Affairs book (learning track). Students see chapters grouped
 * Month → Day (newest first) with their read state. A chapter counts as read
 * once maxPage is at least 50 % of its pages (Handbook 5.4).
 */
@Injectable()
export class GkService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: AccessService,
  ) {}

  async list(user: AuthPayload, filters: GkListFilters = {}) {
    const where = this.listWhere(user, filters);
    const rows = await this.prisma.gkChapter.findMany({
      where,
      orderBy: { date: "desc" },
    });
    const live = user.role === "student" ? await this.access.hasAnyLiveGrant(user.sub) : true;
    const reads = await this.readsFor(user, rows);
    return rows
      .filter((row) => user.role !== "student" || gkChapterReadable(row, live))
      .map((row) => this.present(row, reads.get(row.id)));
  }

  async get(user: AuthPayload, chapterId: string) {
    const row = await this.prisma.gkChapter.findUnique({ where: { id: chapterId } });
    if (!row) {
      throw new NotFoundException({ code: "NOT_FOUND", message: "Chapter not found." });
    }
    if (user.role === "student") {
      const live = await this.access.hasAnyLiveGrant(user.sub);
      if (!gkChapterReadable(row, live)) {
        throw new ForbiddenException({ code: "NO_ACCESS", message: "You do not have access to this chapter." });
      }
    }
    const read = await this.readFor(user, chapterId);
    return this.present(row, read);
  }

  /**
   * Report how far the student has read. `read` is derived, never trusted from
   * the client: a chapter is "read" when maxPage ≥ 50 % of its pages.
   */
  async reportPage(user: AuthPayload, chapterId: string, page: number) {
    if (user.role !== "student") throw this.forbidden("Students only.");
    const row = await this.prisma.gkChapter.findUnique({ where: { id: chapterId } });
    if (!row) throw new NotFoundException({ code: "NOT_FOUND", message: "Chapter not found." });
    const live = await this.access.hasAnyLiveGrant(user.sub);
    if (!gkChapterReadable(row, live)) {
      throw this.forbidden("You do not have access to this chapter.");
    }
    const clamped = Math.max(1, Math.min(Math.floor(page) || 1, Math.max(row.pages, 1)));
    const existing = await this.prisma.gkRead.findUnique({
      where: { userId_chapterId: { userId: user.sub, chapterId } },
    });
    const maxPage = Math.max(clamped, existing?.maxPage ?? 0);
    const read = row.pages > 0 && maxPage >= Math.ceil(row.pages * 0.5);
    const saved = await this.prisma.gkRead.upsert({
      where: { userId_chapterId: { userId: user.sub, chapterId } },
      create: { userId: user.sub, chapterId, maxPage, read },
      update: { maxPage, read },
    });
    return { chapterId, maxPage: saved.maxPage, pages: row.pages, read: saved.read };
  }

  // --- internals -----------------------------------------------------------

  private listWhere(user: AuthPayload, filters: GkListFilters): Prisma.GkChapterWhereInput {
    const where: Prisma.GkChapterWhereInput =
      user.role === "student" ? { publishedAt: { not: null } } : {};
    if (filters.month) {
      where.date = this.monthStartEnd(filters.month);
    }
    if (filters.tag) {
      where.tags = { has: filters.tag };
    }
    if (filters.q) {
      const q = filters.q;
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { tags: { has: q } },
      ];
    }
    return where;
  }

  private monthStartEnd(month: string): Prisma.DateTimeFilter {
    if (!/^\d{4}-\d{2}$/.test(month)) {
      throw new BadRequestException({ code: "VALIDATION", message: "month must be YYYY-MM." });
    }
    const start = new Date(`${month}-01T00:00:00.000Z`);
    const end = new Date(start);
    end.setUTCMonth(start.getUTCMonth() + 1);
    return { gte: start, lt: end };
  }

  private async readsFor(user: AuthPayload, rows: Array<{ id: string }>): Promise<Map<string, { maxPage: number; read: boolean }>> {
    if (user.role !== "student" || rows.length === 0) return new Map();
    const list = await this.prisma.gkRead.findMany({
      where: { userId: user.sub, chapterId: { in: rows.map((row) => row.id) } },
    });
    return new Map(list.map((row) => [row.chapterId, { maxPage: row.maxPage, read: row.read }]));
  }

  private async readFor(user: AuthPayload, chapterId: string) {
    if (user.role !== "student") return undefined;
    return this.prisma.gkRead.findUnique({ where: { userId_chapterId: { userId: user.sub, chapterId } } });
  }

  private present(
    row: {
      id: string;
      date: Date;
      title: string;
      pdfId: string | null;
      pages: number;
      tags: string[];
      audience: string;
      publishedAt: Date | null;
    },
    read: { maxPage: number; read: boolean } | null | undefined,
  ) {
    return {
      id: row.id,
      date: row.date.toISOString().slice(0, 10),
      title: row.title,
      pdfId: row.pdfId,
      pages: row.pages,
      tags: row.tags,
      audience: row.audience,
      publishedAt: row.publishedAt?.toISOString() ?? null,
      // Student read state (undefined for non-students / unpublished).
      maxPage: read?.maxPage ?? 0,
      read: read?.read ?? false,
    };
  }

  private forbidden(message: string) {
    return new ForbiddenException({ code: "NO_ACCESS", message });
  }
}
