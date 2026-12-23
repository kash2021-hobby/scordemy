import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import { IsInt, IsOptional, Min, ValidateIf } from "class-validator";
import { CurrentUser, type AuthPayload } from "../auth/current-user";
import { JwtAuthGuard } from "../auth/jwt.guard";
import { GkService, type GkListFilters } from "./gk.service";

/** Read-only query filters for the GK list: month, tag, and a free-text search. */
class GkListQuery {
  @IsOptional()
  @ValidateIf((_, value) => value !== undefined && value !== "")
  @Transform(({ value }) => (typeof value === "string" ? value : undefined))
  month?: string;

  @IsOptional()
  @ValidateIf((_, value) => value !== undefined && value !== "")
  @Transform(({ value }) => (typeof value === "string" ? value : undefined))
  tag?: string;

  @IsOptional()
  @ValidateIf((_, value) => value !== undefined && value !== "")
  @Transform(({ value }) => (typeof value === "string" ? value : undefined))
  q?: string;
}

class GkReportPageDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page!: number;
}

@ApiTags("gk")
@ApiBearerAuth()
@Controller("gk")
@UseGuards(JwtAuthGuard)
export class GkController {
  constructor(private readonly gk: GkService) {}

  @Get()
  list(@CurrentUser() user: AuthPayload, @Query() query: GkListQuery) {
    return this.gk.list(user, query as GkListFilters);
  }

  @Get(":chapterId")
  get(@CurrentUser() user: AuthPayload, @Param("chapterId") chapterId: string) {
    return this.gk.get(user, chapterId);
  }

  /** Report the furthest page reached; "read" is derived on the server. */
  @Post(":chapterId/pages")
  reportPage(
    @CurrentUser() user: AuthPayload,
    @Param("chapterId") chapterId: string,
    @Body() body: GkReportPageDto,
  ) {
    return this.gk.reportPage(user, chapterId, body.page);
  }
}
