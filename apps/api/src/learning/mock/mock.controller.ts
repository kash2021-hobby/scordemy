import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Roles, RolesGuard } from "../../auth/roles.guard";
import { CurrentUser, type AuthPayload } from "../../auth/current-user";
import { JwtAuthGuard } from "../../auth/jwt.guard";
import { AddQuestionDto, PatchMockDto, PatchQuestionDto, SaveAnswersDto } from "./mock.dto";
import { MockService } from "./mock.service";

@ApiTags("mocks")
@ApiBearerAuth()
@Controller("mocks")
@UseGuards(JwtAuthGuard)
export class MockController {
  constructor(private readonly mocks: MockService) {}

  @Get("course")
  course(@CurrentUser() user: AuthPayload) {
    return this.mocks.listForStudent(user);
  }

  @Get("general")
  general(@CurrentUser() user: AuthPayload) {
    return this.mocks.listGeneral(user);
  }

  @Get("history")
  history(@CurrentUser() user: AuthPayload) {
    return this.mocks.history(user);
  }

  @Post(":mockId/start")
  start(@CurrentUser() user: AuthPayload, @Param("mockId") mockId: string) {
    return this.mocks.start(user, mockId);
  }

  @Post(":mockId/attempts/:attemptId/save")
  save(
    @CurrentUser() user: AuthPayload,
    @Param("mockId") mockId: string,
    @Param("attemptId") attemptId: string,
    @Body() body: SaveAnswersDto,
  ) {
    return this.mocks.save(user, mockId, attemptId, body.answers);
  }

  @Post(":mockId/attempts/:attemptId/submit")
  submit(
    @CurrentUser() user: AuthPayload,
    @Param("mockId") mockId: string,
    @Param("attemptId") attemptId: string,
    @Body() body: SaveAnswersDto,
  ) {
    return this.mocks.submit(user, mockId, attemptId, body.answers);
  }

  @Get("attempts/:attemptId/result")
  result(@CurrentUser() user: AuthPayload, @Param("attemptId") attemptId: string) {
    return this.mocks.result(user, attemptId);
  }
}

@ApiTags("admin-mocks")
@ApiBearerAuth()
@Controller("admin/mocks")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("admin")
export class AdminMockController {
  constructor(private readonly mocks: MockService) {}

  @Get()
  list() {
    return this.mocks.listAdmin();
  }

  @Get(":mockId")
  detail(@Param("mockId", ParseUUIDPipe) mockId: string) {
    return this.mocks.adminDetail(mockId);
  }

  @Patch(":mockId")
  update(
    @CurrentUser() user: AuthPayload,
    @Param("mockId", ParseUUIDPipe) mockId: string,
    @Body() body: PatchMockDto,
  ) {
    return this.mocks.updateMock(user.sub, mockId, body);
  }

  @Post(":mockId/questions")
  addQuestion(
    @CurrentUser() user: AuthPayload,
    @Param("mockId", ParseUUIDPipe) mockId: string,
    @Body() body: AddQuestionDto,
  ) {
    return this.mocks.addQuestion(user.sub, mockId, body);
  }

  @Patch(":mockId/questions/:questionId")
  updateQuestion(
    @CurrentUser() user: AuthPayload,
    @Param("mockId", ParseUUIDPipe) mockId: string,
    @Param("questionId", ParseUUIDPipe) questionId: string,
    @Body() body: PatchQuestionDto,
  ) {
    return this.mocks.updateQuestion(user.sub, mockId, questionId, body);
  }

  @Delete(":mockId/questions/:questionId")
  removeQuestion(
    @CurrentUser() user: AuthPayload,
    @Param("mockId", ParseUUIDPipe) mockId: string,
    @Param("questionId", ParseUUIDPipe) questionId: string,
  ) {
    return this.mocks.removeQuestion(user.sub, mockId, questionId);
  }
}
