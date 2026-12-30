import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CourseAccessGuard } from "../../access/course-access.guard";
import { CurrentUser, type AuthPayload } from "../../auth/current-user";
import { JwtAuthGuard } from "../../auth/jwt.guard";
import { ReportWatchDto } from "./watch.dto";
import { WatchService } from "./watch.service";

@ApiTags("watch")
@ApiBearerAuth()
@Controller("me/streak")
@UseGuards(JwtAuthGuard)
export class StreakController {
  constructor(private readonly watch: WatchService) {}

  /** Consecutive days with at least five minutes of watch time. */
  @Get()
  streak(@CurrentUser() user: AuthPayload) {
    return this.watch.streak(user);
  }
}

@ApiTags("watch")
@ApiBearerAuth()
@Controller("courses")
@UseGuards(JwtAuthGuard, CourseAccessGuard)
export class WatchController {
  constructor(private readonly watch: WatchService) {}

  /** Handbook 6.3 — the player posts its watched ranges every ~10 s. */
  @Post(":courseId/videos/:videoId/watch")
  report(
    @CurrentUser() user: AuthPayload,
    @Param("courseId") courseId: string,
    @Param("videoId") videoId: string,
    @Body() body: ReportWatchDto,
  ) {
    return this.watch.report(user, courseId, videoId, body);
  }

  /** Resume snapshot: where to start the player. */
  @Get(":courseId/videos/:videoId/progress")
  resume(
    @CurrentUser() user: AuthPayload,
    @Param("courseId") courseId: string,
    @Param("videoId") videoId: string,
  ) {
    return this.watch.resume(user, courseId, videoId);
  }

  /** Player open: youtube id, chapters, resume position. Access-gated. */
  @Get(":courseId/videos/:videoId")
  play(
    @CurrentUser() user: AuthPayload,
    @Param("courseId") courseId: string,
    @Param("videoId") videoId: string,
  ) {
    return this.watch.play(user, courseId, videoId);
  }
}
