import { Module } from "@nestjs/common";
import { AccessModule } from "../../access/access.module";
import { CourseAccessGuard } from "../../access/course-access.guard";
import { AuthModule } from "../../auth/auth.module";
import { StreakController, WatchController } from "./watch.controller";
import { WatchService } from "./watch.service";

@Module({
  imports: [AuthModule, AccessModule],
  controllers: [WatchController, StreakController],
  providers: [WatchService, CourseAccessGuard],
  exports: [WatchService],
})
export class WatchModule {}
