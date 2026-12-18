import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  write(actorId: string, action: string, target: string, before?: Prisma.InputJsonValue, after?: Prisma.InputJsonValue) {
    return this.prisma.auditLog.create({
      data: {
        actorId,
        action,
        target,
        before: before ?? Prisma.JsonNull,
        after: after ?? Prisma.JsonNull,
      },
    });
  }
}
