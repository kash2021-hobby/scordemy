import { Module } from "@nestjs/common";
import { MockModule } from "./mock/mock.module";

/**
 * Learning track adds video progress, mocks, doubts, and the journey here.
 * Auth, grants, and migrations stay on the growth track and change only through a pull request.
 * Contracts: docs/contracts.md
 */
@Module({
  imports: [MockModule],
})
export class LearningModule {}
