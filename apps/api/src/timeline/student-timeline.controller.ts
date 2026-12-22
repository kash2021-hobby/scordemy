import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CourseAccessGuard } from "../access/course-access.guard";
import { CurrentUser, type AuthPayload } from "../auth/current-user";
import { JwtAuthGuard } from "../auth/jwt.guard";
import { TimelineService } from "./timeline.service";

@ApiTags("courses")
@ApiBearerAuth()
@Controller("courses")
@UseGuards(JwtAuthGuard, CourseAccessGuard)
export class StudentTimelineController {
  constructor(private readonly timeline: TimelineService) {}

  @Get(":courseId/timeline")
  get(@CurrentUser() user: AuthPayload, @Param("courseId") courseId: string) {
    return this.timeline.studentTimeline(user.sub, courseId);
  }
}
