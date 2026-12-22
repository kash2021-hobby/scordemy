import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { Role } from "@prisma/client";
import { AuditService } from "../audit/audit.service";
import { pageResult, pageWindow } from "../common/pagination";
import { PrismaService } from "../prisma/prisma.service";
import { normalizePhone } from "./phone";
import { roleChangeError, type StaffRole } from "./role.logic";
import type { AssignRoleDto, StaffQueryDto } from "./staff.dto";

@Injectable()
export class StaffService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list(query: StaffQueryDto) {
    const window = pageWindow(query);
    const phone = query.phone ? normalizePhone(query.phone) : null;
    const where = {
      ...(query.role ? { role: query.role as Role } : {}),
      ...(phone ? { phone } : {}),
    };
    const [rows, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        orderBy: [{ role: "asc" }, { phone: "asc" }],
        skip: window.skip,
        take: window.pageSize,
      }),
      this.prisma.user.count({ where }),
    ]);
    return pageResult(
      rows.map((row) => ({
        id: row.id,
        phone: row.phone,
        name: row.name,
        role: row.role,
        plan: row.plan,
      })),
      total,
      window.page,
      window.pageSize,
    );
  }

  async assign(actorId: string, body: AssignRoleDto) {
    const phone = normalizePhone(body.phone);
    if (!phone) {
      throw new BadRequestException({ code: "VALIDATION", message: "Enter a valid Indian mobile number." });
    }
    const existing = await this.prisma.user.findUnique({ where: { phone } });
    if (!existing) {
      const created = await this.prisma.user.create({
        data: {
          phone,
          name: body.name?.trim() || null,
          role: body.role as Role,
          plan: "free",
          lang: "en",
        },
      });
      await this.audit.write(actorId, "role.assign", created.id, undefined, {
        phone: created.phone,
        role: created.role,
      });
      return this.present(created);
    }
    return this.change(actorId, existing.id, body.role);
  }

  async change(actorId: string, userId: string, nextRole: StaffRole) {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
      throw new NotFoundException({ code: "NOT_FOUND", message: "User not found." });
    }
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException({ code: "NOT_FOUND", message: "User not found." });
    }
    if (user.role === nextRole) return this.present(user);

    const adminCount = await this.prisma.user.count({ where: { role: Role.admin } });
    const problem = roleChangeError({
      actorId,
      targetId: user.id,
      currentRole: user.role,
      nextRole,
      adminCount,
    });
    if (problem) {
      throw new BadRequestException({ code: "VALIDATION", message: problem });
    }

    const updated = await this.prisma.user.update({
      where: { id: user.id },
      data: { role: nextRole as Role },
    });
    await this.audit.write(
      actorId,
      "role.assign",
      user.id,
      { phone: user.phone, role: user.role },
      { phone: updated.phone, role: updated.role },
    );
    return this.present(updated);
  }

  private present(user: { id: string; phone: string; name: string | null; role: Role; plan: string }) {
    return {
      id: user.id,
      phone: user.phone,
      name: user.name,
      role: user.role,
      plan: user.plan,
    };
  }
}
