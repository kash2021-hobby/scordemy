import { Injectable, NotFoundException } from "@nestjs/common";
import { Plan, Role } from "@prisma/client";
import { pageResult, pageWindow } from "../common/pagination";
import { PrismaService } from "../prisma/prisma.service";
import { grantIsLive } from "../access/grant.logic";
import { daysLeft, isUuid, loginDaysInWindow, outstandingAmount } from "./students.logic";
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

    return pageResult(rows.slice(window.skip, window.skip + window.pageSize), rows.length, window.page, window.pageSize);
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
}
