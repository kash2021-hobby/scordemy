import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import type { Response } from "express";

const STATUS_CODE: Record<number, string> = {
  400: "VALIDATION",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
  429: "OTP_RATE_LIMITED",
};

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse();
      const parsed = readBody(body, status, exception.message);
      response.status(status).json({ error: parsed });
      return;
    }

    this.logger.error(exception instanceof Error ? exception.stack : exception);
    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      error: { code: "INTERNAL", message: "Something went wrong" },
    });
  }
}

function readBody(body: string | object, status: number, fallback: string): { code: string; message: string } {
  if (typeof body === "string") {
    return { code: STATUS_CODE[status] ?? "ERROR", message: body };
  }
  const record = body as { code?: string; message?: string | string[] };
  const message = Array.isArray(record.message) ? record.message.join(", ") : record.message ?? fallback;
  const code = record.code ?? (Array.isArray(record.message) ? "VALIDATION" : STATUS_CODE[status] ?? "ERROR");
  return { code, message };
}
