import { BadRequestException, Logger, ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import cookieParser from "cookie-parser";
import { AppModule } from "./app.module";
import { ApiExceptionFilter } from "./common/api-exception.filter";
import { isDeployed, startupErrors, startupWarnings } from "./common/startup.logic";

export async function createApp() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { rawBody: true });
  const deployed = isDeployed(process.env);
  // Behind the HTTPS proxy, PDF links and sign-in records need the visitor's real address.
  if (deployed) app.set("trust proxy", 1);
  app.enableShutdownHooks();
  app.use(cookieParser());
  app.enableCors({
    origin: deployed
      ? [process.env.WEB_ORIGIN ?? ""]
      : [process.env.WEB_ORIGIN ?? "http://localhost:3000", "http://localhost:8081"],
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors) => {
        const message = errors
          .flatMap((error) => Object.values(error.constraints ?? {}))
          .join(", ");
        return new BadRequestException({
          code: "VALIDATION",
          message: message || "Invalid request.",
        });
      },
    }),
  );
  app.useGlobalFilters(new ApiExceptionFilter());
  const config = new DocumentBuilder()
    .setTitle("Scordemy API")
    .setDescription("Shared base. Learning-track routes are added later under the same conventions.")
    .setVersion("0.0.1")
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  if (process.env.NODE_ENV !== "production") SwaggerModule.setup("docs", app, document);
  return { app, document };
}

async function bootstrap() {
  const logger = new Logger("Startup");
  const errors = startupErrors(process.env);
  if (errors.length) {
    errors.forEach((message) => logger.error(message));
    process.exit(1);
  }
  startupWarnings(process.env).forEach((message) => logger.warn(message));
  const { app } = await createApp();
  const port = Number(process.env.PORT ?? 3001);
  await app.listen(port);
}

if (process.env.WRITE_OPENAPI !== "1") {
  void bootstrap();
}
