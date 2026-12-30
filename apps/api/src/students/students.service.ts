import { Injectable, NotFoundException } from "@nestjs/common";
import { Plan, Role } from "@prisma/client";
import { pageResult, pageWindow } from "../common/pagination";
import { PrismaService } from "../prisma/prisma.service";
import { grantIsLive } from "../access/grant.logic";
import { courseCompletionPct } from "../timeline/timeline.logic";
import { averageSessionSeconds, daysLeft, isUuid, loginDaysInWindow, mockPercent, outstandingAmount } from "./students.logic";
import type { StudentsQueryDto } from "./students.dto";

@Injectable()
export class StudentsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: StudentsQueryDto) {
    const window = pageWindow(query);
    const now = new Date();
    const needle = query.q?.trim();
    const users = await this.prisma.user.findMany({
      where: {
        role: Role.student,
        plan: Plan.paid,
        ...(needle
          ? {
              OR: [
                { name: { contains: needle, mode: "insensitive" } },
                { phone: { contains: needle.replace(/\s/g, "") } },
              ],
            }
          : {}),
      },
      orderBy: [{ name: "asc" }, { phone: "asc" }],
      include: {
        enrolments: { include: { batch: { select: { id: true, name: true } }, counselor: { select: { name: true } } } },
        grants: true,
        payments: { select: { batchId: true, amount: true } },
        instalments: { select: { status: true } },
        logins: { select: { at: true }, orderBy: { at: "desc" } },
      },
    });

    const rows = users
      .map((user) => this.presentList(user, now))
      .filter((row) => {
        if (query.batchId && row.batchId !== query.batchId) return false;
        if (query.status === "outstanding" && row.outstanding <= 0) return false;
        if (query.status === "cleared" && row.outstanding > 0) return false;
        if (query.status === "expiring" && (row.accessDaysLeft == null || row.accessDaysLeft > 14 || row.accessDaysLeft < 0)) {
          return false;
        }
        return true;
      });

    const page = rows.slice(window.skip, window.skip + window.pageSize);
    const extras = await this.learningExtras(
      page.map((row) => ({ id: row.id, batchId: row.batchId })),
    );
    return pageResult(
      page.map((row) => ({
        ...row,
        completionPct: extras.get(row.id)?.completionPct ?? 0,
        lastMock: extras.get(row.id)?.lastMock ?? null,
      })),
      rows.length,
      window.page,
      window.pageSize,
    );
  }

  async profile(studentId: string) {
    if (!isUuid(studentId)) {
      throw new NotFoundException({ code: "NOT_FOUND", message: "Student not found." });
    }
    const user = await this.prisma.user.findUnique({
      where: { id: studentId },
      include: {
        enrolments: {
          include: {
            batch: { select: { id: true, name: true } },
            counselor: { select: { name: true, phone: true } },
            soldBy: { select: { name: true } },
          },
        },
        grants: { orderBy: { until: "desc" } },
        payments: { orderBy: { at: "desc" } },
        instalments: { orderBy: { dueDate: "asc" } },
        logins: { select: { at: true }, orderBy: { at: "desc" } },
        watchIntervals: { select: { at: true, videoId: true, startS: true, endS: true }, orderBy: { at: "asc" } },
      },
    });
    if (!user || user.role !== Role.student || user.plan !== Plan.paid) {
      throw new NotFoundException({ code: "NOT_FOUND", message: "Student not found." });
    }

    const now = new Date();
    const enrolment = user.enrolments[0] ?? null;
    const paid = user.payments
      .filter((row) => !enrolment || row.batchId === enrolment.batchId)
      .reduce((sum, row) => sum + row.amount, 0);
    const totalFee = enrolment?.totalFee ?? 0;
    const liveGrant = user.grants.find((grant) => grantIsLive(grant.until, grant.revokedAt, now)) ?? null;
    const lastLogin = user.logins[0]?.at ?? null;
    const extras = await this.learningExtras([{ id: user.id, batchId: enrolment?.batchId ?? null }]);
    const learning = extras.get(user.id);

    return {
      id: user.id,
      name: user.name,
      phone: user.phone,
      district: user.district,
      plan: user.plan,
      joinedAt: user.createdAt.toISOString(),
      batchId: enrolment?.batchId ?? null,
      batchName: enrolment?.batch.name ?? null,
      counselorName: enrolment?.counselor?.name ?? null,
      soldByName: enrolment?.soldBy?.name ?? null,
      totalFee,
      paid,
      outstanding: outstandingAmount(totalFee, paid),
      accessUntil: liveGrant?.until.toISOString() ?? null,
      accessDaysLeft: liveGrant ? daysLeft(liveGrant.until, now) : null,
      lastLoginAt: lastLogin?.toISOString() ?? null,
      loginDays30: loginDaysInWindow(
        user.logins.map((row) => row.at),
        now,
      ),
      averageSessionSeconds: averageSessionSeconds(user.watchIntervals),
      completionPct: learning?.completionPct ?? 0,
      courses: learning?.courses ?? [],
      mocks: learning?.mocks ?? [],
      instalments: user.instalments.map((row) => ({
        id: row.id,
        amount: row.amount,
        dueDate: row.dueDate.toISOString().slice(0, 10),
        status: row.status,
      })),
      payments: user.payments.map((row) => ({
        id: row.id,
        amount: row.amount,
        mode: row.mode,
        at: row.at.toISOString(),
      })),
      grants: user.grants.map((row) => ({
        id: row.id,
        scopeType: row.scopeType,
        scopeId: row.scopeId,
        until: row.until.toISOString(),
        live: grantIsLive(row.until, row.revokedAt, now),
      })),
    };
  }

  private presentList(
    user: {
      id: string;
      name: string | null;
      phone: string;
      district: string | null;
      plan: Plan;
      enrolments: Array<{
        batchId: string;
        totalFee: number;
        batch: { id: string; name: string };
        counselor: { name: string | null } | null;
      }>;
      grants: Array<{ until: Date; revokedAt: Date | null }>;
      payments: Array<{ batchId: string; amount: number }>;
      instalments: Array<{ status: string }>;
      logins: Array<{ at: Date }>;
    },
    now: Date,
  ) {
    const enrolment = user.enrolments[0] ?? null;
    const paid = user.payments
      .filter((row) => !enrolment || row.batchId === enrolment.batchId)
      .reduce((sum, row) => sum + row.amount, 0);
    const totalFee = enrolment?.totalFee ?? 0;
    const liveGrant = user.grants.find((grant) => grantIsLive(grant.until, grant.revokedAt, now)) ?? null;
    return {
      id: user.id,
      name: user.name,
      phone: user.phone,
      district: user.district,
      plan: user.plan,
      batchId: enrolment?.batchId ?? null,
      batchName: enrolment?.batch.name ?? null,
      counselorName: enrolment?.counselor?.name ?? null,
      totalFee,
      paid,
      outstanding: outstandingAmount(totalFee, paid),
      overdue: user.instalments.some((row) => row.status === "overdue"),
      accessUntil: liveGrant?.until.toISOString() ?? null,
      accessDaysLeft: liveGrant ? daysLeft(liveGrant.until, now) : null,
      lastLoginAt: user.logins[0]?.at.toISOString() ?? null,
      loginDays30: loginDaysInWindow(
        user.logins.map((row) => row.at),
        now,
      ),
    };
  }

  /** Course completion and submitted mocks from watch progress and attempts. */
  private async learningExtras(students: Array<{ id: string; batchId: string | null }>) {
    const extras = new Map<
      string,
      {
        completionPct: number;
        lastMock: { title: string; percent: number | null; rank: number | null } | null;
        courses: Array<{ id: string; name: string; color: string; completionPct: number; done: number; videos: number }>;
        mocks: Array<{ attemptId: string; title: string; score: number; percent: number | null; rank: number | null }>;
      }
    >();
    if (students.length === 0) return extras;

    const userIds = students.map((row) => row.id);
    const batchIds = [...new Set(students.map((row) => row.batchId).filter((id): id is string => Boolean(id)))];
    const [courses, progress, attempts] = await Promise.all([
      batchIds.length
        ? this.prisma.course.findMany({
            where: { batchId: { in: batchIds } },
            select: {
              id: true,
              batchId: true,
              name: true,
              color: true,
              videos: { select: { id: true, durationS: true } },
            },
          })
        : Promise.resolve([]),
      this.prisma.videoProgress.findMany({
        where: { userId: { in: userIds } },
        select: { userId: true, videoId: true, fraction: true },
      }),
      this.prisma.attempt.findMany({
        where: { userId: { in: userIds }, submittedAt: { not: null } },
        orderBy: { submittedAt: "asc" },
        select: { id: true, userId: true, mockId: true, score: true, rank: true, submittedAt: true },
      }),
    ]);

    const mockIds = [...new Set(attempts.map((row) => row.mockId))];
    const [titles, questionCounts] = await Promise.all([
      mockIds.length
        ? this.prisma.timelineItem.findMany({
            where: { type: "mock", refId: { in: mockIds } },
            select: { refId: true, title: true },
          })
        : Promise.resolve([]),
      mockIds.length
        ? this.prisma.question.groupBy({
            by: ["mockId"],
            where: { mockId: { in: mockIds }, approved: true },
            _count: { _all: true },
          })
        : Promise.resolve([]),
    ]);
    const titleBy = new Map(titles.map((row) => [row.refId, row.title]));
    const countBy = new Map(questionCounts.map((row) => [row.mockId, row._count._all]));
    const progressByUser = new Map<string, Map<string, number>>();
    for (const row of progress) {
      const map = progressByUser.get(row.userId) ?? new Map<string, number>();
      map.set(row.videoId, row.fraction);
      progressByUser.set(row.userId, map);
    }
    const attemptsByUser = new Map<string, typeof attempts>();
    for (const row of attempts) {
      const list = attemptsByUser.get(row.userId) ?? [];
      list.push(row);
      attemptsByUser.set(row.userId, list);
    }

    for (const student of students) {
      const batchCourses = courses.filter((course) => course.batchId === student.batchId);
      const fractions = progressByUser.get(student.id) ?? new Map<string, number>();
      const courseRows = batchCourses.map((course) => {
        const videos = course.videos.map((video) => ({
          durationS: video.durationS,
          fraction: fractions.get(video.id) ?? 0,
        }));
        return {
          id: course.id,
          name: course.name,
          color: course.color,
          completionPct: courseCompletionPct(videos),
          done: course.videos.filter((video) => (fractions.get(video.id) ?? 0) >= 0.9).length,
          videos: course.videos.length,
        };
      });
      const allVideos = batchCourses.flatMap((course) =>
        course.videos.map((video) => ({ durationS: video.durationS, fraction: fractions.get(video.id) ?? 0 })),
      );
      const mockRows = (attemptsByUser.get(student.id) ?? []).map((row) => {
        const questionCount = countBy.get(row.mockId) ?? 0;
        const score = row.score ?? 0;
        return {
          attemptId: row.id,
          title: titleBy.get(row.mockId) ?? "Mock test",
          score,
          percent: mockPercent(score, questionCount),
          rank: row.rank,
        };
      });
      const latest = mockRows[mockRows.length - 1] ?? null;
      extras.set(student.id, {
        completionPct: courseCompletionPct(allVideos),
        lastMock: latest ? { title: latest.title, percent: latest.percent, rank: latest.rank } : null,
        courses: courseRows,
        mocks: mockRows,
      });
    }
    return extras;
  }
}
