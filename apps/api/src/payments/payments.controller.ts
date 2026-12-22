import {
  Body,
  Controller,
  Get,
  Header,
  Param,
  Post,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import type { RawBodyRequest } from "@nestjs/common";
import type { Request, Response } from "express";
import { CurrentUser, type AuthPayload } from "../auth/current-user";
import { JwtAuthGuard } from "../auth/jwt.guard";
import { Roles, RolesGuard } from "../auth/roles.guard";
import { CreateInstalmentDto, PayInstalmentDto } from "./payment.dto";
import { PaymentsService } from "./payments.service";

@ApiTags("payments")
@Controller()
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post("admin/instalments")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  @ApiBearerAuth()
  create(@CurrentUser() user: AuthPayload, @Body() body: CreateInstalmentDto) {
    return this.payments.createInstalment(user.sub, body);
  }

  @Get("admin/payments/export")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  @ApiBearerAuth()
  @Header("content-type", "text/csv")
  async export(@Res() response: Response) {
    const csv = await this.payments.exportCsv();
    response.setHeader("content-disposition", "attachment; filename=payments.csv");
    response.send(csv);
  }

  @Get("me/billing")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  billing(@CurrentUser() user: AuthPayload) {
    return this.payments.studentBilling(user.sub);
  }

  @Post("me/billing/pay")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  pay(@CurrentUser() user: AuthPayload, @Body() body: PayInstalmentDto) {
    return this.payments.createPayLink(user.sub, body.instalmentId);
  }

  @Post("webhooks/razorpay")
  webhook(@Req() request: RawBodyRequest<Request>) {
    const raw = request.rawBody ?? Buffer.from(JSON.stringify(request.body ?? {}));
    const signature = request.header("x-razorpay-signature") ?? undefined;
    return this.payments.handleWebhook(raw, signature);
  }

  @Get("dev/payments/checkout/:instalmentId")
  checkout(@Param("instalmentId") instalmentId: string, @Res() response: Response) {
    if (process.env.NODE_ENV === "production") {
      response.status(404).json({ error: { code: "NOT_FOUND", message: "Not found." } });
      return;
    }
    response.type("html").send(`<!doctype html>
<html><body style="font-family:sans-serif;padding:32px">
<h1>Development checkout</h1>
<p>Razorpay keys are not set. This records the instalment as paid.</p>
<form method="post" action="/dev/payments/checkout/${instalmentId}">
<button type="submit">Pay</button>
</form>
</body></html>`);
  }

  @Post("dev/payments/checkout/:instalmentId")
  simulate(@Param("instalmentId") instalmentId: string) {
    return this.payments.simulatePay(instalmentId);
  }
}
