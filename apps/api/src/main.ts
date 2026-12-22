import { BadRequestException, ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import cookieParser from "cookie-parser";
import { AppModule } from "./app.module";
import { ApiExceptionFilter } from "./common/api-exception.filter";

export async function createApp() {
  const app = await NestFactory.create(AppModule, { rawBody: true });
  app.use(cookieParser());
  app.enableCors({
    origin: [process.env.WEB_ORIGIN ?? "http://localhost:3000", "http://localhost:8081"],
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
  SwaggerModule.setup("docs", app, document);
  return { app, document };
}

async function bootstrap() {
  const { app } = await createApp();
  const port = Number(process.env.PORT ?? 3001);
  await app.listen(port);
}

if (process.env.WRITE_OPENAPI !== "1") {
  void bootstrap();
}
