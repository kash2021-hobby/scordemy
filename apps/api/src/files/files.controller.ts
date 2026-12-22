import {
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from "@nestjs/swagger";
import type { Request, Response } from "express";
import { memoryStorage } from "multer";
import { CurrentUser, type AuthPayload } from "../auth/current-user";
import { JwtAuthGuard } from "../auth/jwt.guard";
import { Roles, RolesGuard } from "../auth/roles.guard";
import { FilesService } from "./files.service";

@ApiTags("files")
@Controller()
export class FilesController {
  constructor(private readonly files: FilesService) {}

  @Post("admin/files")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  @ApiBearerAuth()
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    schema: {
      type: "object",
      properties: { file: { type: "string", format: "binary" } },
    },
  })
  @UseInterceptors(FileInterceptor("file", { storage: memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } }))
  upload(@CurrentUser() user: AuthPayload, @UploadedFile() file: Express.Multer.File) {
    return this.files.upload(user, file);
  }

  @Post("files/:fileId/url")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  issueUrl(@CurrentUser() user: AuthPayload, @Param("fileId") fileId: string, @Req() request: Request) {
    const base = `${request.protocol}://${request.get("host")}`;
    return this.files.issueUrl(user, fileId, base);
  }

  @Get("files/:fileId/content")
  async content(
    @Param("fileId") fileId: string,
    @Query("uid") userId: string,
    @Query("exp") exp: string,
    @Query("sig") signature: string,
    @Res() response: Response,
  ) {
    const result = await this.files.readContent(fileId, userId, Number(exp), signature ?? "");
    response.setHeader("Content-Type", result.mime);
    response.setHeader("Content-Disposition", "inline");
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("Cache-Control", "private, max-age=0, no-store");
    response.send(result.bytes);
  }
}
