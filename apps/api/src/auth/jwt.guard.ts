import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import type { Request } from "express";
import { PrismaService } from "../prisma/prisma.service";
import type { AuthPayload } from "./current-user";

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user?: AuthPayload }>();
    const header = request.header("authorization");
    const fromHeader = header?.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : undefined;
    const token = fromHeader || request.cookies?.access_token;
    if (!token) {
      throw new UnauthorizedException({ code: "UNAUTHORIZED", message: "Sign in required." });
    }

    let payload: AuthPayload;
    try {
      payload = await this.jwt.verifyAsync<AuthPayload>(token);
    } catch {
      throw new UnauthorizedException({ code: "UNAUTHORIZED", message: "Sign in required." });
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, role: true },
    });
    if (!user) {
      throw new UnauthorizedException({ code: "UNAUTHORIZED", message: "Sign in required." });
    }
    request.user = { sub: user.id, role: user.role, sid: payload.sid };
    return true;
  }
}
