import { Body, Controller, Get, Param, Patch, Post, Put, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthPayload } from "../auth/current-user";
import { JwtAuthGuard } from "../auth/jwt.guard";
import { Roles, RolesGuard } from "../auth/roles.guard";
import { AddTimelineItemDto, PatchTimelineItemDto, ReorderTimelineDto } from "./timeline.dto";
import { TimelineService } from "./timeline.service";

@ApiTags("admin-timeline")
@ApiBearerAuth()
@Controller("admin")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("admin")
export class AdminTimelineController {
  constructor(private readonly timeline: TimelineService) {}

  @Get("courses/:courseId/timeline")
  get(@Param("courseId") courseId: string) {
    return this.timeline.adminTimeline(courseId);
  }

  @Post("courses/:courseId/timeline")
  add(
    @CurrentUser() user: AuthPayload,
    @Param("courseId") courseId: string,
    @Body() body: AddTimelineItemDto,
  ) {
    return this.timeline.addItem(user.sub, courseId, body);
  }

  @Put("courses/:courseId/timeline")
  reorder(
    @CurrentUser() user: AuthPayload,
    @Param("courseId") courseId: string,
    @Body() body: ReorderTimelineDto,
  ) {
    return this.timeline.reorder(user.sub, courseId, body.itemIds);
  }

  @Patch("timeline/:itemId")
  patch(
    @CurrentUser() user: AuthPayload,
    @Param("itemId") itemId: string,
    @Body() body: PatchTimelineItemDto,
  ) {
    return this.timeline.patchItem(user.sub, itemId, body);
  }
}
