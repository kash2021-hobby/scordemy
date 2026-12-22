import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthPayload } from "../auth/current-user";
import { JwtAuthGuard } from "../auth/jwt.guard";
import { Roles, RolesGuard } from "../auth/roles.guard";
import { CreateScheduleDto, PatchScheduleDto, ScheduleQueryDto } from "./schedule.dto";
import { ScheduleService } from "./schedule.service";

@ApiTags("admin-schedule")
@ApiBearerAuth()
@Controller("admin/schedule")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("admin")
export class ScheduleController {
  constructor(private readonly schedule: ScheduleService) {}

  @Get()
  list(@Query() query: ScheduleQueryDto) {
    return this.schedule.list(query);
  }

  @Post()
  create(@CurrentUser() user: AuthPayload, @Body() body: CreateScheduleDto) {
    return this.schedule.create(user.sub, body);
  }

  @Patch(":scheduleId")
  patch(@CurrentUser() user: AuthPayload, @Param("scheduleId") scheduleId: string, @Body() body: PatchScheduleDto) {
    return this.schedule.patch(user.sub, scheduleId, body);
  }
}
