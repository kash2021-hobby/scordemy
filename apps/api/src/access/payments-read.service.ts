import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class PaymentsReadService {
  constructor(private readonly prisma: PrismaService) {}

  async overview() {
    await this.refreshOverdue();
    const now = new Date();
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    const yesterday = new Date(start);
    yesterday.setDate(yesterday.getDate() - 1);

    const [todayRows, yesterdayRows, enrolments, payments, overdue, recent] = await Promise.all([
      this.prisma.payment.findMany({ where: { at: { gte: start } }, select: { amount: true } }),
      this.prisma.payment.findMany({
        where: { at: { gte: yesterday, lt: start } },
        select: { amount: true },
      }),
      this.prisma.enrolment.findMany({ select: { userId: true, batchId: true, totalFee: true } }),
      this.prisma.payment.groupBy({
        by: ["userId", "batchId"],
        _sum: { amount: true },
      }),
      this.prisma.instalment.findMany({
        where: { status: "overdue" },
        select: { userId: true, amount: true },
      }),
      this.prisma.payment.findMany({
        orderBy: { at: "desc" },
        take: 8,
        include: {
          user: { select: { id: true, name: true } },
          batch: { select: { id: true, name: true } },
        },
      }),
    ]);

    const paidByKey = new Map(payments.map((row) => [`${row.userId}:${row.batchId}`, row._sum.amount ?? 0]));
    let outstanding = 0;
    const outstandingStudents = new Set<string>();
    for (const enrolment of enrolments) {
      const paid = paidByKey.get(`${enrolment.userId}:${enrolment.batchId}`) ?? 0;
      const due = Math.max(0, enrolment.totalFee - paid);
      if (due > 0) {
        outstanding += due;
        outstandingStudents.add(enrolment.userId);
      }
    }

    const collectedToday = todayRows.reduce((sum, row) => sum + row.amount, 0);
    const collectedYesterday = yesterdayRows.reduce((sum, row) => sum + row.amount, 0);
    const overdueAmount = overdue.reduce((sum, row) => sum + row.amount, 0);
    const overdueStudents = new Set(overdue.map((row) => row.userId)).size;

    const grants = await this.prisma.accessGrant.findMany({
      where: { revokedAt: null },
      orderBy: { until: "desc" },
    });

    const rows = await Promise.all(
      recent.map(async (payment) => {
        const grant = grants.find(
          (row) =>
            row.userId === payment.userId &&
            ((row.scopeType === "batch" && row.scopeId === payment.batchId) || row.scopeType === "course"),
        );
        const instalments = await this.prisma.instalment.findMany({
          where: { userId: payment.userId, batchId: payment.batchId },
          orderBy: { dueDate: "asc" },
        });
        const paidCount = await this.prisma.payment.count({
          where: { userId: payment.userId, batchId: payment.batchId, at: { lte: payment.at } },
        });
        return {
          id: payment.id,
          studentName: payment.user.name ?? "Student",
          batchName: payment.batch.name,
          amount: payment.amount,
          mode: payment.mode,
          instalmentLabel:
            instalments.length === 0
              ? "Full"
              : `${Math.min(Math.max(paidCount, 1), instalments.length)} of ${instalments.length}`,
          accessUntil: grant?.until.toISOString() ?? null,
        };
      }),
    );

    const focus = recent[0]
      ? await this.instalmentFocus(recent[0].userId, recent[0].batchId)
      : enrolments[0]
        ? await this.instalmentFocus(enrolments[0].userId, enrolments[0].batchId)
        : null;

    return {
      collectedToday,
      collectedYesterday,
      outstanding,
      outstandingStudents: outstandingStudents.size,
      overdueAmount,
      overdueStudents,
      recent: rows,
      focus,
    };
  }

  private async refreshOverdue() {
    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    await this.prisma.instalment.updateMany({
      where: { status: "due", dueDate: { lt: new Date(today) } },
      data: { status: "overdue" },
    });
  }

  private async instalmentFocus(userId: string, batchId: string) {
    const [user, enrolment, payments, instalments] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId }, select: { name: true } }),
      this.prisma.enrolment.findUnique({ where: { userId_batchId: { userId, batchId } } }),
      this.prisma.payment.aggregate({ where: { userId, batchId }, _sum: { amount: true } }),
      this.prisma.instalment.findMany({
        where: { userId, batchId },
        orderBy: { dueDate: "asc" },
      }),
    ]);
    const next = instalments.find((row) => row.status !== "paid") ?? null;
    return {
      studentName: user?.name ?? "Student",
      totalFee: enrolment?.totalFee ?? 0,
      paid: payments._sum.amount ?? 0,
      nextAmount: next?.amount ?? null,
      nextDue: next?.dueDate.toISOString() ?? null,
    };
  }
}
