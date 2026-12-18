import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { AccessService } from "./access.service";
import { CourseAccessGuard } from "./course-access.guard";
import { CoursesController } from "./courses.controller";

@Module({
  imports: [AuthModule],
  controllers: [CoursesController],
  providers: [AccessService, CourseAccessGuard],
  exports: [AccessService],
})
export class AccessModule {}
