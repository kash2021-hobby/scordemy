import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/jwt.guard";
import { Roles, RolesGuard } from "../auth/roles.guard";
import { StudentsQueryDto } from "./students.dto";
import { StudentsService } from "./students.service";

@ApiTags("admin-students")
@ApiBearerAuth()
@Controller("admin/students")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("admin")
export class StudentsController {
  constructor(private readonly students: StudentsService) {}

  @Get()
  list(@Query() query: StudentsQueryDto) {
    return this.students.list(query);
  }

  @Get(":studentId")
  profile(@Param("studentId") studentId: string) {
    return this.students.profile(studentId);
  }
}
