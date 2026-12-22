import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleDestroy,
  OnModuleInit,
  ServiceUnavailableException,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { GrantScope, Plan, Role } from "@prisma/client";
import { AuditService } from "../audit/audit.service";
import { normalizePhone } from "../auth/phone";
import { EventsService } from "../events/events.service";
import { PrismaService } from "../prisma/prisma.service";
import type { CreateInstalmentDto } from "./payment.dto";
import {
  accessUntilAfterPayment,
  STATUS_JOB_MS,
  instalmentStatus,
  modeLabel,
  webhookSignatureValid,
} from "./payment.logic";
import { createPaymentLink } from "./razorpay";

@Injectable()
export class PaymentsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PaymentsService.name);
  private timer: NodeJS.Timeout | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly audit: AuditService,
    private readonly events: EventsService,
  ) {}

  onModuleInit() {
    if (process.env.SKIP_DB_CONNECT === "1") return;
    void this.refreshStatuses();
    this.timer = setInterval(() => void this.refreshStatuses(), STATUS_JOB_MS);
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  async refreshStatuses() {
    try {
      const now = new Date();
      const open = await this.prisma.instalment.findMany({
        where: { status: { in: ["due", "overdue"] } },
      });
      for (const row of open) {
        const next = instalmentStatus(row.dueDate, false, now);
        if (next !== row.status) {
          await this.prisma.instalment.update({ where: { id: row.id }, data: { status: next } });
        }
      }
    } catch (error) {
      this.logger.error(error instanceof Error ? error.stack : error);
    }
  }

  async createInstalment(actorId: string, body: CreateInstalmentDto) {
    const phone = normalizePhone(body.phone);
    if (!phone) {
      throw new BadRequestException({ code: "VALIDATION", message: "Enter a valid Indian mobile number." });
    }
    const student = await this.prisma.user.findUnique({ where: { phone } });
    if (!student || student.role !== Role.student) {
      throw new NotFoundException({ code: "NOT_FOUND", message: "Student not found." });
    }
    const batch = await this.prisma.batch.findUnique({ where: { id: body.batchId } });
    if (!batch) {
      throw new NotFoundException({ code: "NOT_FOUND", message: "Batch not found." });
    }
    const dueDate = new Date(body.dueDate);
    if (Number.isNaN(dueDate.getTime())) {
      throw new BadRequestException({ code: "VALIDATION", message: "Enter a due date." });
    }

    const existing = await this.prisma.enrolment.findUnique({
      where: { userId_batchId: { userId: student.id, batchId: batch.id } },
    });
    await this.prisma.enrolment.upsert({
      where: { userId_batchId: { userId: student.id, batchId: batch.id } },
      update: body.totalFee ? { totalFee: body.totalFee } : {},
      create: {
        userId: student.id,
        batchId: batch.id,
        totalFee: body.totalFee ?? batch.price,
      },
    });

    const row = await this.prisma.instalment.create({
      data: {
        userId: student.id,
        batchId: batch.id,
        amount: body.amount,
        dueDate,
        status: instalmentStatus(dueDate, false, new Date()),
      },
    });
    await this.audit.write(
      actorId,
      "instalment.create",
      row.id,
      existing ? { totalFee: existing.totalFee } : undefined,
      {
        userId: student.id,
        batchId: batch.id,
        amount: row.amount,
        dueDate: body.dueDate,
        totalFee: body.totalFee ?? existing?.totalFee ?? batch.price,
      },
    );
    return {
      id: row.id,
      amount: row.amount,
      dueDate: row.dueDate.toISOString().slice(0, 10),
      status: row.status,
    };
  }

  async studentBilling(userId: string) {
    await this.refreshStatuses();
    const enrolment = await this.prisma.enrolment.findFirst({
      where: { userId },
      include: { batch: { select: { id: true, name: true } } },
      orderBy: { batchId: "asc" },
    });
    if (!enrolment) {
      return { next: null, instalments: [], paid: 0, totalFee: 0, batchName: null };
    }
    const [instalments, paid] = await Promise.all([
      this.prisma.instalment.findMany({
        where: { userId, batchId: enrolment.batchId },
        orderBy: { dueDate: "asc" },
      }),
      this.prisma.payment.aggregate({
        where: { userId, batchId: enrolment.batchId },
        _sum: { amount: true },
      }),
    ]);
    const next = instalments.find((row) => row.status !== "paid") ?? null;
    return {
      batchName: enrolment.batch.name,
      totalFee: enrolment.totalFee,
      paid: paid._sum.amount ?? 0,
      next: next
        ? {
            id: next.id,
            amount: next.amount,
            dueDate: next.dueDate.toISOString().slice(0, 10),
            status: next.status,
          }
        : null,
      instalments: instalments.map((row) => ({
        id: row.id,
        amount: row.amount,
        dueDate: row.dueDate.toISOString().slice(0, 10),
        status: row.status,
      })),
    };
  }

  async createPayLink(userId: string, instalmentId?: string) {
    const billing = await this.studentBilling(userId);
    const targetId = instalmentId ?? billing.next?.id;
    if (!targetId) {
      throw new BadRequestException({ code: "VALIDATION", message: "Nothing is due." });
    }
    const instalment = await this.prisma.instalment.findUnique({ where: { id: targetId } });
    if (!instalment || instalment.userId !== userId) {
      throw new NotFoundException({ code: "NOT_FOUND", message: "Instalment not found." });
    }
    if (instalment.status === "paid") {
      throw new BadRequestException({ code: "VALIDATION", message: "This instalment is already paid." });
    }
    const student = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!student) {
      throw new NotFoundException({ code: "NOT_FOUND", message: "Student not found." });
    }

    const keyId = this.config.get<string>("RAZORPAY_KEY_ID")?.trim();
    const keySecret = this.config.get<string>("RAZORPAY_KEY_SECRET")?.trim();
    const webOrigin = this.config.get<string>("WEB_ORIGIN") ?? "http://localhost:3000";

    if (keyId && keySecret) {
      try {
        const link = await createPaymentLink({
          keyId,
          keySecret,
          amountRupees: instalment.amount,
          referenceId: instalment.id,
          description: `Instalment · ${billing.batchName ?? "Scordemy"}`,
          contact: student.phone,
          callbackUrl: `${webOrigin}/student`,
        });
        return { url: link.short_url, amount: instalment.amount, instalmentId: instalment.id };
      } catch (error) {
        throw new ServiceUnavailableException({
          code: "PAYMENT_LINK",
          message: error instanceof Error ? error.message : "Could not create a payment link.",
        });
      }
    }

    if (process.env.NODE_ENV === "production") {
      throw new ServiceUnavailableException({
        code: "PAYMENT_UNAVAILABLE",
        message: "Payments are not configured.",
      });
    }

    const api = `http://localhost:${this.config.get<string>("PORT") ?? "3001"}`;
    this.logger.warn(`Razorpay keys missing. Development checkout for instalment ${instalment.id}`);
    return {
      url: `${api}/dev/payments/checkout/${instalment.id}`,
      amount: instalment.amount,
      instalmentId: instalment.id,
    };
  }

  async handleWebhook(rawBody: Buffer, signature: string | undefined) {
    const secret = this.config.get<string>("RAZORPAY_WEBHOOK_SECRET")?.trim();
    if (!secret) {
      throw new UnauthorizedException({ code: "UNAUTHORIZED", message: "Webhook secret is not set." });
    }
    if (!signature || !webhookSignatureValid(rawBody, signature, secret)) {
      throw new UnauthorizedException({ code: "UNAUTHORIZED", message: "Invalid webhook signature." });
    }
    const payload = JSON.parse(rawBody.toString("utf8")) as RazorpayWebhook;
    return this.recordFromWebhook(payload);
  }

  async simulatePay(instalmentId: string) {
    if (process.env.NODE_ENV === "production") {
      throw new NotFoundException({ code: "NOT_FOUND", message: "Not found." });
    }
    const instalment = await this.prisma.instalment.findUnique({ where: { id: instalmentId } });
    if (!instalment) {
      throw new NotFoundException({ code: "NOT_FOUND", message: "Instalment not found." });
    }
    return this.recordPayment({
      userId: instalment.userId,
      batchId: instalment.batchId,
      amount: instalment.amount,
      mode: "UPI",
      ref: `dev_${instalment.id}_${Date.now()}`,
      instalmentId: instalment.id,
    });
  }

  async exportCsv() {
    const rows = await this.prisma.payment.findMany({
      orderBy: { at: "desc" },
      include: {
        user: { select: { name: true, phone: true } },
        batch: { select: { name: true } },
      },
    });
    const header = "student,phone,batch,amount,mode,ref,at";
    const lines = rows.map((row) =>
      [row.user.name ?? "", row.user.phone, row.batch.name, row.amount, row.mode, row.ref ?? "", row.at.toISOString()]
        .map(csvCell)
        .join(","),
    );
    return [header, ...lines].join("\n");
  }

  private async recordFromWebhook(payload: RazorpayWebhook) {
    const event = payload.event ?? "";
    if (event !== "payment_link.paid" && event !== "payment.captured") {
      return { ignored: true, event };
    }
    const link = payload.payload?.payment_link?.entity;
    const payment = payload.payload?.payment?.entity;
    const reference = link?.reference_id ?? payment?.notes?.instalmentId;
    const ref = payment?.id ?? link?.id;
    if (!reference || !ref) {
      throw new BadRequestException({ code: "VALIDATION", message: "Webhook is missing a payment reference." });
    }
    const instalment = await this.prisma.instalment.findUnique({ where: { id: reference } });
    if (!instalment) {
      throw new NotFoundException({ code: "NOT_FOUND", message: "Instalment not found." });
    }
    const amountPaise = payment?.amount ?? link?.amount ?? instalment.amount * 100;
    return this.recordPayment({
      userId: instalment.userId,
      batchId: instalment.batchId,
      amount: Math.round(amountPaise / 100),
      mode: modeLabel(payment?.method),
      ref,
      instalmentId: instalment.id,
    });
  }

  private async recordPayment(input: {
    userId: string;
    batchId: string;
    amount: number;
    mode: string;
    ref: string;
    instalmentId: string;
  }) {
    const existing = await this.prisma.payment.findFirst({ where: { ref: input.ref } });
    if (existing) {
      return { id: existing.id, duplicate: true };
    }

    const payment = await this.prisma.$transaction(async (tx) => {
      const created = await tx.payment.create({
        data: {
          userId: input.userId,
          batchId: input.batchId,
          amount: input.amount,
          mode: input.mode,
          ref: input.ref,
        },
      });
      await tx.instalment.update({
        where: { id: input.instalmentId },
        data: { status: "paid" },
      });
      return created;
    });

    await this.grantAccess(input.userId, input.batchId);
    await this.prisma.user.update({ where: { id: input.userId }, data: { plan: Plan.paid } });
    await this.events.emit(input.userId, "payment", {
      paymentId: payment.id,
      amount: input.amount,
      instalmentId: input.instalmentId,
    });
    await this.audit.write(input.userId, "payment.record", payment.id, undefined, {
      amount: input.amount,
      ref: input.ref,
    });
    return { id: payment.id, duplicate: false };
  }

  private async grantAccess(userId: string, batchId: string) {
    const now = new Date();
    const live = await this.prisma.accessGrant.findFirst({
      where: { userId, scopeType: "batch", scopeId: batchId, revokedAt: null, until: { gte: now } },
      orderBy: { until: "desc" },
    });
    const next = await this.prisma.instalment.findFirst({
      where: { userId, batchId, status: { not: "paid" } },
      orderBy: { dueDate: "asc" },
    });
    const until = accessUntilAfterPayment({
      now,
      liveUntil: live?.until ?? null,
      nextDueDay: next ? next.dueDate.toISOString().slice(0, 10) : null,
    });
    if (live) {
      if (until.getTime() > live.until.getTime()) {
        await this.prisma.accessGrant.update({ where: { id: live.id }, data: { until } });
      }
      return;
    }
    await this.prisma.accessGrant.create({
      data: {
        userId,
        scopeType: GrantScope.batch,
        scopeId: batchId,
        until,
        reason: "Payment",
      },
    });
    await this.events.emit(userId, "access", { action: "grant", batchId, until: until.toISOString() });
  }
}

type RazorpayWebhook = {
  event?: string;
  payload?: {
    payment_link?: { entity?: { id?: string; reference_id?: string; amount?: number } };
    payment?: { entity?: { id?: string; amount?: number; method?: string; notes?: { instalmentId?: string } } };
  };
};

function csvCell(value: string | number) {
  const text = String(value);
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}
