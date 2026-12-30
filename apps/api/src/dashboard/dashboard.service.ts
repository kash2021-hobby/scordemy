import { Injectable } from "@nestjs/common";
import { Plan, Role } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import {
  addDays,
  isBelowThreshold,
  kolkataDay,
  kolkataDayStart,
  kolkataWeekStart,
  latestAttempts,
  newPaidThisWeek,
  scorePercent,
} from "./dashboard.logic";

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async overview() {
    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    await this.prisma.instalment.updateMany({
      where: { status: "due", dueDate: { lt: new Date(today) } },
      data: { status: "overdue" },
    });

    const now = new Date();
    const todayStart = kolkataDayStart(now);
    const tomorrow = addDays(todayStart, 1);
    const yesterday = addDays(todayStart, -1);
    const weekStart = kolkataWeekStart(now);
    const weekEnd = addDays(weekStart, 7);
    const activityStart = addDays(todayStart, -13);
    const weekAhead = addDays(now, 7);

    const [todayRows, yesterdayRows, payments, enrolments, paidStudents, overdue, expiring, sessions, logins, attempts] =
      await Promise.all([
        this.prisma.payment.findMany({ where: { at: { gte: todayStart, lt: tomorrow } }, select: { amount: true } }),
        this.prisma.payment.findMany({ where: { at: { gte: yesterday, lt: todayStart } }, select: { amount: true } }),
        this.prisma.payment.findMany({ select: { userId: true, batchId: true, amount: true, at: true } }),
        this.prisma.enrolment.findMany({ select: { userId: true, batchId: true, totalFee: true } }),
        this.prisma.user.count({ where: { role: Role.student, plan: Plan.paid } }),
        this.prisma.instalment.findMany({
          where: { status: "overdue" },
          include: { user: { select: { id: true, name: true } } },
          take: 8,
        }),
        this.prisma.accessGrant.findMany({
          where: { revokedAt: null, until: { gt: now, lte: weekAhead } },
          include: { user: { select: { id: true, name: true } } },
          take: 8,
        }),
        this.prisma.schedule.findMany({
          where: { startsAt: { gte: now, lt: weekAhead } },
          include: { teacher: { select: { name: true } } },
          orderBy: { startsAt: "asc" },
          take: 8,
        }),
        this.prisma.login.findMany({
          where: { at: { gte: activityStart, lt: tomorrow } },
          select: { userId: true, at: true },
        }),
        this.prisma.attempt.findMany({
          where: {
            submittedAt: { not: null },
            mock: { passMark: { not: null } },
            user: { role: Role.student, plan: Plan.paid },
          },
          include: {
            user: { select: { id: true, name: true } },
            mock: {
              select: {
                id: true,
                passMark: true,
                questions: { where: { approved: true }, select: { id: true } },
              },
            },
          },
        }),
      ]);

    const latest = latestAttempts(
      attempts
        .filter((row) => row.submittedAt)
        .map((row) => ({
          ...row,
          submittedAt: row.submittedAt as Date,
        })),
    );
    const below = latest
      .filter((row) => isBelowThreshold(row.score ?? 0, row.mock.questions.length, row.mock.passMark))
      .sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());
    const mockTitles = await this.prisma.timelineItem.findMany({
      where: { type: "mock", refId: { in: below.map((row) => row.mockId) } },
      select: { refId: true, title: true },
    });
    const titleByMock = new Map(mockTitles.map((row) => [row.refId, row.title]));

    const firstPaid = new Map<string, Date>();
    const paidByKey = new Map<string, number>();
    for (const payment of payments) {
      const current = firstPaid.get(payment.userId);
      if (!current || payment.at < current) firstPaid.set(payment.userId, payment.at);
      const key = `${payment.userId}:${payment.batchId}`;
      paidByKey.set(key, (paidByKey.get(key) ?? 0) + payment.amount);
    }

    let outstanding = 0;
    for (const enrolment of enrolments) {
      const paid = paidByKey.get(`${enrolment.userId}:${enrolment.batchId}`) ?? 0;
      outstanding += Math.max(0, enrolment.totalFee - paid);
    }

    const activity = Array.from({ length: 14 }, (_, index) => {
      const dayStart = addDays(activityStart, index);
      const day = kolkataDay(dayStart);
      const users = new Set(
        logins.filter((row) => kolkataDay(row.at) === day).map((row) => row.userId),
      );
      return { day, logins: users.size };
    });

    return {
      collectedToday: todayRows.reduce((sum, row) => sum + row.amount, 0),
      collectedYesterday: yesterdayRows.reduce((sum, row) => sum + row.amount, 0),
      newPaidThisWeek: newPaidThisWeek([...firstPaid.values()], weekStart, weekEnd),
      paidStudents,
      outstanding,
      belowThresholdMocks: below.length,
      activity,
      attention: [
        ...overdue.map((row) => ({
          kind: "overdue" as const,
          title: "Overdue instalment",
          detail: `${row.user.name ?? "Student"} · ₹${row.amount.toLocaleString("en-IN")}`,
          href: `/admin/students/${row.user.id}`,
        })),
        ...expiring.map((row) => ({
          kind: "expiring" as const,
          title: "Access expiring",
          detail: `${row.user.name ?? "Student"} · till ${row.until.toLocaleString("en-GB", { timeZone: "Asia/Kolkata" })}`,
          href: "/admin/access",
        })),
        ...below.slice(0, 8).map((row) => {
          const percent = scorePercent(row.score ?? 0, row.mock.questions.length);
          const shown = percent == null ? "—" : `${Math.round(percent)}%`;
          return {
            kind: "mock" as const,
            title: "Below-threshold mock",
            detail: `${row.user.name ?? "Student"} · ${titleByMock.get(row.mockId) ?? "Mock"} · ${shown} (pass ${row.mock.passMark}%)`,
            href: `/admin/students/${row.user.id}`,
          };
        }),
        ...sessions.map((row) => ({
          kind: "session" as const,
          title: row.type === "session" ? "Doubt session" : "Class",
          detail: `${row.title} · ${row.teacher.name ?? "Teacher"}`,
          href: "/admin/schedule",
        })),
      ],
    };
  }
}
