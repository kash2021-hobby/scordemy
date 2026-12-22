import { Module } from "@nestjs/common";
import { AccessModule } from "../access/access.module";
import { AuthModule } from "../auth/auth.module";
import { GkController } from "./gk.controller";
import { GkService } from "./gk.service";

@Module({
  imports: [AuthModule, AccessModule],
  controllers: [GkController],
  providers: [GkService],
})
export class GkModule {}
