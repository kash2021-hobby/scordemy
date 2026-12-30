import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AccessModule } from "./access/access.module";
import { AuditModule } from "./audit/audit.module";
import { CatalogModule } from "./catalog/catalog.module";
import { DashboardModule } from "./dashboard/dashboard.module";
import { AuthModule } from "./auth/auth.module";
import { EventsModule } from "./events/events.module";
import { FilesModule } from "./files/files.module";
import { GkModule } from "./gk/gk.module";
import { HealthController } from "./health.controller";
import { HomeModule } from "./home/home.module";
import { LearningModule } from "./learning/learning.module";
import { PaymentsModule } from "./payments/payments.module";
import { PrismaModule } from "./prisma/prisma.module";
import { ScheduleModule } from "./schedule/schedule.module";
import { StudentsModule } from "./students/students.module";
import { TimelineModule } from "./timeline/timeline.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuditModule,
    EventsModule,
    AuthModule,
    AccessModule,
    FilesModule,
    GkModule,
    CatalogModule,
    TimelineModule,
    ScheduleModule,
    StudentsModule,
    DashboardModule,
    PaymentsModule,
    LearningModule,
    HomeModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
