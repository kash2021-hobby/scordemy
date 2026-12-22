import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { Role, ScheduleType } from "@prisma/client";
import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";
import type { CreateScheduleDto, PatchScheduleDto, ScheduleQueryDto } from "./schedule.dto";
import { parseTopics, teacherClashes } from "./schedule.logic";

@Injectable()
export class ScheduleService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list(query: ScheduleQueryDto) {
    const from = query.from ? new Date(query.from) : undefined;
    const to = query.to ? new Date(query.to) : undefined;
    const rows = await this.prisma.schedule.findMany({
      where: {
        ...(query.teacherId ? { teacherId: query.teacherId } : {}),
        ...(from || to
          ? {
              startsAt: {
                ...(from ? { gte: from } : {}),
                ...(to ? { lt: to } : {}),
              },
            }
          : {}),
      },
      orderBy: { startsAt: "asc" },
      include: {
        course: { select: { id: true, name: true } },
        teacher: { select: { id: true, name: true, phone: true } },
      },
    });
    return rows.map((row) => this.present(row));
  }

  async create(actorId: string, body: CreateScheduleDto) {
    const startsAt = this.requireStart(body.startsAt);
    await this.assertCourse(body.courseId);
    await this.assertTeacher(body.teacherId);
    await this.assertNoClash(body.teacherId, startsAt);

    const row = await this.prisma.schedule.create({
      data: {
        courseId: body.courseId,
        teacherId: body.teacherId,
        type: body.type as ScheduleType,
        title: body.title.trim(),
        startsAt,
        topics: parseTopics(body.topics),
      },
      include: {
        course: { select: { id: true, name: true } },
        teacher: { select: { id: true, name: true, phone: true } },
      },
    });
    if (row.type === "session") {
      await this.ensureSession(row.courseId, row.teacherId, row.startsAt);
    }
    await this.audit.write(actorId, "schedule.create", row.id, undefined, this.snapshot(row));
    return this.present(row);
  }

  async patch(actorId: string, scheduleId: string, body: PatchScheduleDto) {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(scheduleId)) {
      throw new NotFoundException({ code: "NOT_FOUND", message: "Schedule row not found." });
    }
    const current = await this.prisma.schedule.findUnique({ where: { id: scheduleId } });
    if (!current) {
      throw new NotFoundException({ code: "NOT_FOUND", message: "Schedule row not found." });
    }

    const courseId = body.courseId ?? current.courseId;
    const teacherId = body.teacherId ?? current.teacherId;
    const startsAt = body.startsAt ? this.requireStart(body.startsAt) : current.startsAt;
    await this.assertCourse(courseId);
    await this.assertTeacher(teacherId);
    await this.assertNoClash(teacherId, startsAt, current.id);

    const row = await this.prisma.schedule.update({
      where: { id: current.id },
      data: {
        courseId,
        teacherId,
        type: (body.type ?? current.type) as ScheduleType,
        title: body.title?.trim() ?? current.title,
        startsAt,
        topics: body.topics ? parseTopics(body.topics) : current.topics,
      },
      include: {
        course: { select: { id: true, name: true } },
        teacher: { select: { id: true, name: true, phone: true } },
      },
    });
    if (row.type === "session") {
      await this.ensureSession(row.courseId, row.teacherId, row.startsAt);
    }
    await this.audit.write(actorId, "schedule.patch", row.id, this.snapshot(current), this.snapshot(row));
    return this.present(row);
  }

  private async assertNoClash(teacherId: string, startsAt: Date, ignoreId?: string) {
    const others = await this.prisma.schedule.findMany({
      where: { teacherId, ...(ignoreId ? { id: { not: ignoreId } } : {}) },
      select: { startsAt: true },
    });
    if (teacherClashes(startsAt, others.map((row) => row.startsAt))) {
      throw new BadRequestException({
        code: "TEACHER_CLASH",
        message: "This teacher already has an event within 90 min.",
      });
    }
  }

  private async ensureSession(courseId: string, teacherId: string, startsAt: Date) {
    const existing = await this.prisma.session.findFirst({
      where: { courseId, startsAt },
    });
    if (existing) return;
    await this.prisma.session.create({
      data: { courseId, teacherId, startsAt, status: "scheduled" },
    });
  }

  private async assertCourse(courseId: string) {
    const course = await this.prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
      throw new NotFoundException({ code: "NOT_FOUND", message: "Course not found." });
    }
  }

  private async assertTeacher(teacherId: string) {
    const teacher = await this.prisma.user.findUnique({ where: { id: teacherId } });
    if (!teacher || teacher.role !== Role.teacher) {
      throw new BadRequestException({ code: "VALIDATION", message: "Choose a teacher." });
    }
  }

  private requireStart(value: string) {
    const startsAt = new Date(value);
    if (Number.isNaN(startsAt.getTime())) {
      throw new BadRequestException({ code: "VALIDATION", message: "Enter a date and time." });
    }
    return startsAt;
  }

  private snapshot(row: {
    courseId: string;
    teacherId: string;
    type: string;
    title: string;
    startsAt: Date;
    topics: string[];
  }) {
    return {
      courseId: row.courseId,
      teacherId: row.teacherId,
      type: row.type,
      title: row.title,
      startsAt: row.startsAt.toISOString(),
      topics: row.topics,
    };
  }

  private present(row: {
    id: string;
    courseId: string;
    teacherId: string;
    type: string;
    title: string;
    startsAt: Date;
    topics: string[];
    course: { id: string; name: string };
    teacher: { id: string; name: string | null; phone: string };
  }) {
    return {
      id: row.id,
      courseId: row.courseId,
      teacherId: row.teacherId,
      type: row.type,
      title: row.title,
      startsAt: row.startsAt.toISOString(),
      topics: row.topics,
      courseName: row.course.name,
      teacherName: row.teacher.name,
    };
  }
}
