import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common";
import { GrantScope, Plan, Role } from "@prisma/client";
import { AuditService } from "../audit/audit.service";
import { EventsService } from "../events/events.service";
import { pageResult, pageWindow, type PageQuery } from "../common/pagination";
import { PrismaService } from "../prisma/prisma.service";
import { normalizePhone } from "../auth/phone";
import { EXPIRY_JOB_MS, grantIsLive, reminderKind } from "./grant.logic";
import type { CreateGrantDto } from "./grant.dto";

@Injectable()
export class GrantsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(GrantsService.name);
  private timer: NodeJS.Timeout | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly events: EventsService,
  ) {}

  onModuleInit() {
    if (process.env.SKIP_DB_CONNECT === "1") return;
    void this.runExpiryJob();
    this.timer = setInterval(() => void this.runExpiryJob(), EXPIRY_JOB_MS);
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  async catalog() {
    const [batches, courses] = await Promise.all([
      this.prisma.batch.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
      this.prisma.course.findMany({
        orderBy: { name: "asc" },
        select: { id: true, name: true, batchId: true },
      }),
    ]);
    return { batches, courses };
  }

  async list(query: PageQuery) {
    const window = pageWindow(query);
    const [rows, total] = await Promise.all([
      this.prisma.accessGrant.findMany({
        orderBy: { until: "asc" },
        skip: window.skip,
        take: window.pageSize,
        include: { user: { select: { id: true, name: true, phone: true } } },
      }),
      this.prisma.accessGrant.count(),
    ]);
    const now = new Date();
    return pageResult(
      rows.map((row) => ({
        id: row.id,
        userId: row.userId,
        studentName: row.user.name,
        phone: row.user.phone,
        scopeType: row.scopeType,
        scopeId: row.scopeId,
        until: row.until.toISOString(),
        reason: row.reason,
        revokedAt: row.revokedAt?.toISOString() ?? null,
        live: grantIsLive(row.until, row.revokedAt, now),
      })),
      total,
      window.page,
      window.pageSize,
    );
  }

  async summary() {
    const now = new Date();
    const week = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const expiring7d = await this.prisma.accessGrant.count({
      where: { revokedAt: null, until: { gt: now, lte: week } },
    });
    const reminders = await this.prisma.notification.count({
      where: { kind: { in: ["access_expiry_7d", "access_expiry_1d"] } },
    });
    return { expiring7d, reminders };
  }

  async create(actorId: string, body: CreateGrantDto) {
    const phone = normalizePhone(body.phone);
    if (!phone) {
      throw new BadRequestException({ code: "VALIDATION", message: "Enter a valid Indian mobile number." });
    }
    const until = new Date(body.until);
    if (Number.isNaN(until.getTime()) || until.getTime() <= Date.now()) {
      throw new BadRequestException({ code: "VALIDATION", message: "Access must end at a future date and time." });
    }
    const student = await this.prisma.user.findUnique({ where: { phone } });
    if (!student || student.role !== Role.student) {
      throw new NotFoundException({ code: "NOT_FOUND", message: "Student not found." });
    }
    await this.assertScope(body.scopeType, body.scopeId);

    const grant = await this.prisma.accessGrant.create({
      data: {
        userId: student.id,
        scopeType: body.scopeType as GrantScope,
        scopeId: body.scopeId,
        until,
        grantedById: actorId,
        reason: body.reason?.trim() || null,
      },
    });
    await this.prisma.user.update({ where: { id: student.id }, data: { plan: Plan.paid } });
    await this.audit.write(actorId, "access.grant", grant.id, undefined, {
      userId: student.id,
      scopeType: grant.scopeType,
      scopeId: grant.scopeId,
      until: grant.until.toISOString(),
      reason: grant.reason,
    });
    await this.events.emit(student.id, "access", { grantId: grant.id, action: "grant" });
    return { id: grant.id, until: grant.until.toISOString() };
  }

  async revoke(actorId: string, grantId: string) {
    const grant = await this.prisma.accessGrant.findUnique({ where: { id: grantId } });
    if (!grant) {
      throw new NotFoundException({ code: "NOT_FOUND", message: "Grant not found." });
    }
    if (grant.revokedAt) {
      return { id: grant.id, revokedAt: grant.revokedAt.toISOString() };
    }
    const revokedAt = new Date();
    const updated = await this.prisma.accessGrant.update({
      where: { id: grant.id },
      data: { revokedAt },
    });
    await this.syncPlan(grant.userId);
    await this.audit.write(actorId, "access.revoke", grant.id, { until: grant.until.toISOString() }, {
      revokedAt: revokedAt.toISOString(),
    });
    await this.events.emit(grant.userId, "access", { grantId: grant.id, action: "revoke" });
    return { id: updated.id, revokedAt: revokedAt.toISOString() };
  }

  async runExpiryJob() {
    try {
      const now = new Date();
      const grants = await this.prisma.accessGrant.findMany({
        where: { revokedAt: null, until: { gt: now } },
        include: { user: { select: { id: true, name: true } } },
      });
      for (const grant of grants) {
        const kind = reminderKind(grant.until, now);
        if (!kind) continue;
        const deepLink = `access:${grant.id}:${kind === "access_expiry_1d" ? "1d" : "7d"}`;
        const existing = await this.prisma.notification.findFirst({
          where: { userId: grant.userId, kind, deepLink },
        });
        if (existing) continue;
        const days = kind === "access_expiry_1d" ? "1 day" : "7 days";
        await this.prisma.notification.create({
          data: {
            userId: grant.userId,
            kind,
            title: "Access ending soon",
            body: `Your access ends in ${days}.`,
            deepLink,
          },
        });
      }
    } catch (error) {
      this.logger.error(error instanceof Error ? error.stack : error);
    }
  }

  private async assertScope(scopeType: "batch" | "course", scopeId: string) {
    if (scopeType === "batch") {
      const batch = await this.prisma.batch.findUnique({ where: { id: scopeId } });
      if (!batch) throw new NotFoundException({ code: "NOT_FOUND", message: "Batch not found." });
      return;
    }
    const course = await this.prisma.course.findUnique({ where: { id: scopeId } });
    if (!course) throw new NotFoundException({ code: "NOT_FOUND", message: "Course not found." });
  }

  private async syncPlan(userId: string) {
    const now = new Date();
    const live = await this.prisma.accessGrant.count({
      where: { userId, revokedAt: null, until: { gte: now } },
    });
    await this.prisma.user.update({
      where: { id: userId },
      data: { plan: live > 0 ? Plan.paid : Plan.free },
    });
  }
}
