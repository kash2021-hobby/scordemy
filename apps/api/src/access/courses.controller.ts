import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/jwt.guard";
import { AccessService } from "./access.service";
import { CourseAccessGuard } from "./course-access.guard";

@ApiTags("courses")
@ApiBearerAuth()
@Controller("courses")
@UseGuards(JwtAuthGuard, CourseAccessGuard)
export class CoursesController {
  constructor(private readonly access: AccessService) {}

  @Get(":courseId")
  get(@Param("courseId") courseId: string) {
    return this.access.courseForStudent(courseId);
  }
}
