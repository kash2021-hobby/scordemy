import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthPayload } from "./current-user";
import { JwtAuthGuard } from "./jwt.guard";
import { Roles, RolesGuard } from "./roles.guard";
import { AssignRoleDto, PatchRoleDto, StaffQueryDto } from "./staff.dto";
import { StaffService } from "./staff.service";

@ApiTags("admin-staff")
@ApiBearerAuth()
@Controller("admin/staff")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("admin")
export class StaffController {
  constructor(private readonly staff: StaffService) {}

  @Get()
  list(@Query() query: StaffQueryDto) {
    return this.staff.list(query);
  }

  @Post()
  assign(@CurrentUser() user: AuthPayload, @Body() body: AssignRoleDto) {
    return this.staff.assign(user.sub, body);
  }

  @Patch(":userId")
  change(@CurrentUser() user: AuthPayload, @Param("userId") userId: string, @Body() body: PatchRoleDto) {
    return this.staff.change(user.sub, userId, body.role);
  }
}
