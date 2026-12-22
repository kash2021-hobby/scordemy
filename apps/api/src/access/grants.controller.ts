import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthPayload } from "../auth/current-user";
import { JwtAuthGuard } from "../auth/jwt.guard";
import { Roles, RolesGuard } from "../auth/roles.guard";
import { PageQueryDto } from "../common/page.query";
import { CreateGrantDto } from "./grant.dto";
import { GrantsService } from "./grants.service";

@ApiTags("admin-access")
@ApiBearerAuth()
@Controller("admin")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("admin")
export class GrantsController {
  constructor(private readonly grants: GrantsService) {}

  @Get("catalog")
  catalog() {
    return this.grants.catalog();
  }

  @Get("access")
  list(@Query() query: PageQueryDto) {
    return this.grants.list(query);
  }

  @Get("access/summary")
  summary() {
    return this.grants.summary();
  }

  @Post("access")
  create(@CurrentUser() user: AuthPayload, @Body() body: CreateGrantDto) {
    return this.grants.create(user.sub, body);
  }

  @Post("access/:grantId/revoke")
  revoke(@CurrentUser() user: AuthPayload, @Param("grantId") grantId: string) {
    return this.grants.revoke(user.sub, grantId);
  }
}
