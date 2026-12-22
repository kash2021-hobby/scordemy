import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { RolesGuard } from "../auth/roles.guard";
import { ScheduleController } from "./schedule.controller";
import { ScheduleService } from "./schedule.service";

@Module({
  imports: [AuthModule],
  controllers: [ScheduleController],
  providers: [ScheduleService, RolesGuard],
})
export class ScheduleModule {}
