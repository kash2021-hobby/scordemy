import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { grantAllows } from "./access.logic";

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
