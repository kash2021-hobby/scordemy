import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import type { Request } from "express";
import type { AuthPayload } from "./current-user";

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user?: AuthPayload }>();
    const header = request.header("authorization");
    const fromHeader = header?.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : undefined;
    const token = fromHeader || request.cookies?.access_token;
    if (!token) {
      throw new UnauthorizedException({ code: "UNAUTHORIZED", message: "Sign in required." });
    }
    try {
      const payload = await this.jwt.verifyAsync<AuthPayload>(token);
      request.user = payload;
      return true;
    } catch {
      throw new UnauthorizedException({ code: "UNAUTHORIZED", message: "Sign in required." });
    }
  }
}
