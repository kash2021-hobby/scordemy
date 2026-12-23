import { Module } from "@nestjs/common";
import { AccessModule } from "../../access/access.module";
import { CourseAccessGuard } from "../../access/course-access.guard";
import { AuthModule } from "../../auth/auth.module";
import { WatchController } from "./watch.controller";
import { WatchService } from "./watch.service";

@Module({
  imports: [AuthModule, AccessModule],
  controllers: [WatchController],
  providers: [WatchService, CourseAccessGuard],
  exports: [WatchService],
})
export class WatchModule {}
