import { Body, Controller, Get, Patch, Post, Req, Res, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOkResponse, ApiTags } from "@nestjs/swagger";
import type { Request, Response } from "express";
import { PageQueryDto } from "../common/page.query";
import { pageResult, pageWindow } from "../common/pagination";
import { PrismaService } from "../prisma/prisma.service";
import { AuthService } from "./auth.service";
import { RefreshDto, SendOtpDto, UpdateMeDto, VerifyOtpDto } from "./auth.dto";
import { clearAuthCookies, setAuthCookies } from "./cookies";
import { CurrentUser, type AuthPayload } from "./current-user";
import { JwtAuthGuard } from "./jwt.guard";
import { Query } from "@nestjs/common";

@ApiTags("auth")
@Controller()
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly prisma: PrismaService,
  ) {}

  @Post("auth/otp/send")
  send(@Body() body: SendOtpDto) {
    return this.auth.sendOtp(body.phone, body.deviceFingerprint);
  }

  @Post("auth/otp/verify")
  async verify(@Body() body: VerifyOtpDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const session = await this.auth.verifyOtp(body.phone, body.otp, body.deviceFingerprint, request.ip ?? null);
    setAuthCookies(response, session.accessToken, session.refreshToken);
    return session;
  }

  @Post("auth/refresh")
  async refresh(
    @Body() body: RefreshDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const token = body.refreshToken ?? request.cookies?.refresh_token;
    const session = await this.auth.refresh(token);
    setAuthCookies(response, session.accessToken, session.refreshToken);
    return session;
  }

  @Post("auth/logout")
  async logout(@Body() body: RefreshDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const token = body.refreshToken ?? request.cookies?.refresh_token;
    const result = await this.auth.logout(token);
    clearAuthCookies(response);
    return result;
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  me(@CurrentUser() user: AuthPayload) {
    return this.auth.me(user.sub);
  }

  @Patch("me")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  updateMe(@CurrentUser() user: AuthPayload, @Body() body: UpdateMeDto) {
    return this.auth.updateMe(user.sub, body);
  }

  @Get("me/grants")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOkResponse({ description: "Paginated access grants for the signed-in user." })
  async grants(@CurrentUser() user: AuthPayload, @Query() query: PageQueryDto) {
    const window = pageWindow(query);
    const where = { userId: user.sub };
    const [rows, total] = await Promise.all([
      this.prisma.accessGrant.findMany({
        where,
        orderBy: { until: "asc" },
        skip: window.skip,
        take: window.pageSize,
      }),
      this.prisma.accessGrant.count({ where }),
    ]);
    return pageResult(
      rows.map((row) => ({
        id: row.id,
        scopeType: row.scopeType,
        scopeId: row.scopeId,
        until: row.until.toISOString(),
        revokedAt: row.revokedAt?.toISOString() ?? null,
        reason: row.reason,
      })),
      total,
      window.page,
      window.pageSize,
    );
  }
}
