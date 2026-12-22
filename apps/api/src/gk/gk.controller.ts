import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthPayload } from "../auth/current-user";
import { JwtAuthGuard } from "../auth/jwt.guard";
import { GkService } from "./gk.service";

@ApiTags("gk")
@ApiBearerAuth()
@Controller("gk")
@UseGuards(JwtAuthGuard)
export class GkController {
  constructor(private readonly gk: GkService) {}

  @Get()
  list(@CurrentUser() user: AuthPayload) {
    return this.gk.list(user);
  }

  @Get(":chapterId")
  get(@CurrentUser() user: AuthPayload, @Param("chapterId") chapterId: string) {
    return this.gk.get(user, chapterId);
  }
}
