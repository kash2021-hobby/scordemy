import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { AccessService } from "./access.service";
import { CourseAccessGuard } from "./course-access.guard";
import { CoursesController } from "./courses.controller";
import { GrantsController } from "./grants.controller";
import { GrantsService } from "./grants.service";
import { MyCoursesController } from "./my-courses.controller";
import { PaymentsReadController } from "./payments-read.controller";
import { PaymentsReadService } from "./payments-read.service";

@Module({
  imports: [AuthModule],
  controllers: [CoursesController, MyCoursesController, GrantsController, PaymentsReadController],
  providers: [AccessService, CourseAccessGuard, GrantsService, PaymentsReadService],
  exports: [AccessService],
})
export class AccessModule {}
