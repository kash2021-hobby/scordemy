import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { Request } from "express";

export type AuthPayload = {
  sub: string;
  role: "student" | "teacher" | "counselor" | "admin";
  sid: string;
};

export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): AuthPayload => {
  const request = ctx.switchToHttp().getRequest<Request & { user: AuthPayload }>();
  return request.user;
});
