import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import type { Request } from "express";
import type { AuthPayload } from "../auth/current-user";
import { AccessService } from "./access.service";

@Injectable()
export class CourseAccessGuard implements CanActivate {
  constructor(private readonly access: AccessService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user: AuthPayload }>();
    const courseId = request.params.courseId;
    if (typeof courseId !== "string" || courseId.length === 0) return false;
    await this.access.assertCourse(request.user.sub, courseId);
    return true;
  }
}
