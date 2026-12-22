import { Module } from "@nestjs/common";
import { AccessModule } from "../access/access.module";
import { AuthModule } from "../auth/auth.module";
import { RolesGuard } from "../auth/roles.guard";
import { FilesController } from "./files.controller";
import { FilesService } from "./files.service";
import { StorageService } from "./storage.service";

@Module({
  imports: [AuthModule, AccessModule],
  controllers: [FilesController],
  providers: [FilesService, StorageService, RolesGuard],
  exports: [FilesService],
})
export class FilesModule {}
