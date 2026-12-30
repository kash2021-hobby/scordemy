import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { Role, type Batch, type Course } from "@prisma/client";
import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";
import type { CreateBatchDto, CreateCourseDto, PatchBatchDto, PatchCourseDto } from "./catalog.dto";
import { priceError } from "./catalog.logic";

/** B02 · Batches and the courses inside them. The timeline builder fills each course. */
@Injectable()
export class CatalogService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list() {
    const batches = await this.prisma.batch.findMany({
      orderBy: { name: "asc" },
      include: {
        courses: {
          orderBy: { name: "asc" },
          include: {
            teacher: { select: { name: true, phone: true } },
            _count: { select: { videos: true, timeline: true } },
          },
        },
      },
    });
    return batches.map((batch) => ({
      ...this.presentBatch(batch),
      courses: batch.courses.map((course) => ({
        ...this.presentCourse(course),
        teacherName: course.teacher.name ?? course.teacher.phone,
        videoCount: course._count.videos,
        itemCount: course._count.timeline,
      })),
    }));
  }

  async createBatch(actorId: string, body: CreateBatchDto) {
    this.assertPrice(body.price, body.mrp);
    await this.assertBatchName(body.name);
    const batch = await this.prisma.batch.create({
      data: { name: body.name, exam: body.exam, price: body.price, mrp: body.mrp, language: body.language },
    });
    const after = this.presentBatch(batch);
    await this.audit.write(actorId, "batch.create", batch.id, undefined, after);
    return after;
  }

  async updateBatch(actorId: string, batchId: string, body: PatchBatchDto) {
    const current = await this.prisma.batch.findUnique({ where: { id: batchId } });
    if (!current) throw new NotFoundException({ code: "NOT_FOUND", message: "Batch not found." });
    this.assertPrice(body.price ?? current.price, body.mrp ?? current.mrp);
    if (body.name !== undefined) await this.assertBatchName(body.name, batchId);
    const batch = await this.prisma.batch.update({
      where: { id: batchId },
      data: { name: body.name, exam: body.exam, price: body.price, mrp: body.mrp, language: body.language },
    });
    const after = this.presentBatch(batch);
    await this.audit.write(actorId, "batch.update", batch.id, this.presentBatch(current), after);
    return after;
  }

  async createCourse(actorId: string, body: CreateCourseDto) {
    const batch = await this.prisma.batch.findUnique({ where: { id: body.batchId }, select: { id: true } });
    if (!batch) throw new BadRequestException({ code: "VALIDATION", message: "Choose a batch." });
    await this.assertTeacher(body.teacherId);
    await this.assertCourseName(body.batchId, body.name);
    const course = await this.prisma.course.create({
      data: {
        batchId: body.batchId,
        name: body.name,
        nameAs: body.nameAs || null,
        teacherId: body.teacherId,
        color: body.color,
      },
    });
    const after = this.presentCourse(course);
    await this.audit.write(actorId, "course.create", course.id, undefined, after);
    return after;
  }

  async updateCourse(actorId: string, courseId: string, body: PatchCourseDto) {
    const current = await this.prisma.course.findUnique({ where: { id: courseId } });
    if (!current) throw new NotFoundException({ code: "NOT_FOUND", message: "Course not found." });
    if (body.teacherId !== undefined) await this.assertTeacher(body.teacherId);
    if (body.name !== undefined) await this.assertCourseName(current.batchId, body.name, courseId);
    const course = await this.prisma.course.update({
      where: { id: courseId },
      data: {
        name: body.name,
        nameAs: body.nameAs === undefined ? undefined : body.nameAs || null,
        teacherId: body.teacherId,
        color: body.color,
      },
    });
    const after = this.presentCourse(course);
    await this.audit.write(actorId, "course.update", course.id, this.presentCourse(current), after);
    return after;
  }

  private assertPrice(price: number, mrp: number) {
    const problem = priceError(price, mrp);
    if (problem) throw new BadRequestException({ code: "VALIDATION", message: problem });
  }

  private async assertTeacher(teacherId: string) {
    const teacher = await this.prisma.user.findUnique({ where: { id: teacherId }, select: { role: true } });
    if (teacher?.role !== Role.teacher) {
      throw new BadRequestException({ code: "VALIDATION", message: "Choose a teacher." });
    }
  }

  private async assertBatchName(name: string, ignoreId?: string) {
    const same = await this.prisma.batch.findFirst({
      where: { name: { equals: name, mode: "insensitive" }, id: { not: ignoreId } },
      select: { id: true },
    });
    if (same) throw new ConflictException({ code: "CONFLICT", message: "A batch with this name already exists." });
  }

  private async assertCourseName(batchId: string, name: string, ignoreId?: string) {
    const same = await this.prisma.course.findFirst({
      where: { batchId, name: { equals: name, mode: "insensitive" }, id: { not: ignoreId } },
      select: { id: true },
    });
    if (same) throw new ConflictException({ code: "CONFLICT", message: "This batch already has a course with this name." });
  }

  private presentBatch(batch: Batch) {
    return {
      id: batch.id,
      name: batch.name,
      exam: batch.exam,
      price: batch.price,
      mrp: batch.mrp,
      language: batch.language,
    };
  }

  private presentCourse(course: Course) {
    return {
      id: course.id,
      batchId: course.batchId,
      name: course.name,
      nameAs: course.nameAs,
      teacherId: course.teacherId,
      color: course.color,
    };
  }
}
