import { Module } from "@nestjs/common";
import { AccessModule } from "../../access/access.module";
import { AuthModule } from "../../auth/auth.module";
import { RolesGuard } from "../../auth/roles.guard";
import { AdminMockController, MockController } from "./mock.controller";
import { MockService } from "./mock.service";

@Module({
  imports: [AuthModule, AccessModule],
  controllers: [MockController, AdminMockController],
  providers: [MockService, RolesGuard],
  exports: [MockService],
})
export class MockModule {}
