import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthPayload } from "../auth/current-user";
import { JwtAuthGuard } from "../auth/jwt.guard";
import { AccessService } from "./access.service";

@ApiTags("courses")
@ApiBearerAuth()
@Controller("me/courses")
@UseGuards(JwtAuthGuard)
export class MyCoursesController {
  constructor(private readonly access: AccessService) {}

  @Get()
  list(@CurrentUser() user: AuthPayload) {
    return this.access.coursesForUser(user.sub);
  }
}
