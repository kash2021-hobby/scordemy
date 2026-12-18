import { randomUUID } from "node:crypto";
import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import type { EventName } from "./event-names";

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  emit(userId: string | null, name: EventName, props: Prisma.InputJsonValue = {}) {
    return this.prisma.event.create({
      data: {
        id: randomUUID(),
        userId,
        name,
        props,
        at: new Date(),
      },
    });
  }
}
