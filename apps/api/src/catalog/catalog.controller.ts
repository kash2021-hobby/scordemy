import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthPayload } from "../auth/current-user";
import { JwtAuthGuard } from "../auth/jwt.guard";
import { Roles, RolesGuard } from "../auth/roles.guard";
import { CreateBatchDto, CreateCourseDto, PatchBatchDto, PatchCourseDto } from "./catalog.dto";
import { CatalogService } from "./catalog.service";

@ApiTags("admin-catalog")
@ApiBearerAuth()
@Controller("admin")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("admin")
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get("batches")
  list() {
    return this.catalog.list();
  }

  @Post("batches")
  createBatch(@CurrentUser() user: AuthPayload, @Body() body: CreateBatchDto) {
    return this.catalog.createBatch(user.sub, body);
  }

  @Patch("batches/:batchId")
  updateBatch(
    @CurrentUser() user: AuthPayload,
    @Param("batchId", ParseUUIDPipe) batchId: string,
    @Body() body: PatchBatchDto,
  ) {
    return this.catalog.updateBatch(user.sub, batchId, body);
  }

  @Post("courses")
  createCourse(@CurrentUser() user: AuthPayload, @Body() body: CreateCourseDto) {
    return this.catalog.createCourse(user.sub, body);
  }

  @Patch("courses/:courseId")
  updateCourse(
    @CurrentUser() user: AuthPayload,
    @Param("courseId", ParseUUIDPipe) courseId: string,
    @Body() body: PatchCourseDto,
  ) {
    return this.catalog.updateCourse(user.sub, courseId, body);
  }
}
