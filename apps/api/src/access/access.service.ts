import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { grantAllows } from "./access.logic";
import { coursesWithAccess, defaultCourseId } from "./my-courses.logic";

@Injectable()
export class AccessService {
  constructor(private readonly prisma: PrismaService) {}

  async assertCourse(userId: string, courseId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true, batchId: true },
    });
    if (!course) {
      throw new NotFoundException({ code: "NOT_FOUND", message: "Course not found." });
    }
    const grants = await this.prisma.accessGrant.findMany({
      where: { userId },
      select: { scopeType: true, scopeId: true, until: true, revokedAt: true },
    });
    const allowed = grantAllows(grants, course.id, course.batchId, new Date());
    if (!allowed) {
      throw new ForbiddenException({
        code: "NO_ACCESS",
        message: "You do not have access to this course.",
      });
    }
  }

  async hasAnyLiveGrant(userId: string, now = new Date()): Promise<boolean> {
    const grants = await this.prisma.accessGrant.findMany({
      where: { userId },
      select: { until: true, revokedAt: true },
    });
    return grants.some((grant) => !grant.revokedAt && grant.until.getTime() >= now.getTime());
  }

  /** Every course the user can open now, and which one to open first. */
  async coursesForUser(userId: string, now = new Date()) {
    const grants = await this.prisma.accessGrant.findMany({
      where: { userId, revokedAt: null, until: { gte: now } },
      select: { scopeType: true, scopeId: true, until: true, revokedAt: true },
    });
    if (grants.length === 0) return { defaultCourseId: null, courses: [] };
    const scopeIds = grants.map((grant) => grant.scopeId);
    const [rows, lastWatched] = await Promise.all([
      this.prisma.course.findMany({
        where: { OR: [{ id: { in: scopeIds } }, { batchId: { in: scopeIds } }] },
        orderBy: [{ batch: { name: "asc" } }, { name: "asc" }],
        select: { id: true, name: true, nameAs: true, batchId: true, batch: { select: { name: true } } },
      }),
      this.prisma.videoProgress.findFirst({
        where: { userId },
        orderBy: { updatedAt: "desc" },
        select: { video: { select: { courseId: true } } },
      }),
    ]);
    const courses = coursesWithAccess(rows, grants, now);
    return {
      defaultCourseId: defaultCourseId(courses, lastWatched?.video.courseId ?? null),
      courses: courses.map((course) => ({
        id: course.id,
        name: course.name,
        nameAs: course.nameAs,
        batchId: course.batchId,
        batchName: course.batch.name,
      })),
    };
  }

  async courseForStudent(courseId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      include: {
        videos: {
          orderBy: { n: "asc" },
          select: { id: true, n: true, title: true, youtubeId: true, durationS: true },
        },
      },
    });
    if (!course) {
      throw new NotFoundException({ code: "NOT_FOUND", message: "Course not found." });
    }
    return {
      id: course.id,
      name: course.name,
      nameAs: course.nameAs,
      batchId: course.batchId,
      videos: course.videos.map((video) => ({
        id: video.id,
        n: video.n,
        title: video.title,
        durationS: video.durationS,
      })),
    };
  }
}
