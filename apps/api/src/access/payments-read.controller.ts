import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/jwt.guard";
import { Roles, RolesGuard } from "../auth/roles.guard";
import { PaymentsReadService } from "./payments-read.service";

@ApiTags("admin-payments")
@ApiBearerAuth()
@Controller("admin/payments")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("admin")
export class PaymentsReadController {
  constructor(private readonly payments: PaymentsReadService) {}

  @Get("overview")
  overview() {
    return this.payments.overview();
  }
}
