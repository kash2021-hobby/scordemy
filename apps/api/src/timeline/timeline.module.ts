import { Module } from "@nestjs/common";
import { AccessModule } from "../access/access.module";
import { CourseAccessGuard } from "../access/course-access.guard";
import { AuthModule } from "../auth/auth.module";
import { StudentTimelineController } from "./student-timeline.controller";
import { AdminTimelineController } from "./timeline.controller";
import { TimelineService } from "./timeline.service";

@Module({
  imports: [AuthModule, AccessModule],
  controllers: [AdminTimelineController, StudentTimelineController],
  providers: [TimelineService, CourseAccessGuard],
  exports: [TimelineService],
})
export class TimelineModule {}
