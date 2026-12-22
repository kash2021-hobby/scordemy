import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { pageResult, pageWindow, type PageQuery } from "../common/pagination";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  write(actorId: string, action: string, target: string, before?: Prisma.InputJsonValue, after?: Prisma.InputJsonValue) {
    return this.prisma.auditLog.create({
      data: {
        actorId,
        action,
        target,
        before: before ?? Prisma.JsonNull,
        after: after ?? Prisma.JsonNull,
      },
    });
  }

  async list(query: PageQuery & { action?: string }) {
    const window = pageWindow(query);
    const where = query.action?.trim() ? { action: query.action.trim() } : {};
    const [rows, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        orderBy: { at: "desc" },
        skip: window.skip,
        take: window.pageSize,
        include: { actor: { select: { id: true, name: true, phone: true, role: true } } },
      }),
      this.prisma.auditLog.count({ where }),
    ]);
    return pageResult(
      rows.map((row) => ({
        id: row.id,
        action: row.action,
        target: row.target,
        before: row.before,
        after: row.after,
        at: row.at.toISOString(),
        actor: {
          id: row.actor.id,
          name: row.actor.name,
          phone: row.actor.phone,
          role: row.actor.role,
        },
      })),
      total,
      window.page,
      window.pageSize,
    );
  }
}
