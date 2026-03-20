import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
  Logger,
  HttpException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import {
  ApiResponse,
  BusinessCode,
} from '@/common/interfaces/response.interface';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);
  private readonly isProduction = process.env.NODE_ENV === 'production';

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    const { method, url, ip } = request;
    const userAgent = request.get('user-agent') || '';
    const requestId =
      request.headers['x-request-id'] || this.generateRequestId();

    const status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = '服务器内部错误';
    let exceptionType = 'UnknownException';

    if (exception instanceof HttpException) {
      exceptionType = 'HttpException';
      message = exception.message;
      const errorResponse = exception.getResponse();
      this.logger.error(
        `[${exceptionType}] ${message} | Method: ${method} | Path: ${url} | IP: ${ip} | RequestId: ${requestId} | UserAgent: ${userAgent}`,
        this.isProduction ? undefined : exception.stack,
      );
      if (
        !this.isProduction &&
        typeof errorResponse === 'object' &&
        errorResponse !== null
      ) {
        this.logger.debug(
          `[${exceptionType}] Response: ${JSON.stringify(errorResponse)}`,
        );
      }
    } else if (exception instanceof Error) {
      exceptionType = 'Error';
      message = exception.message;
      this.logger.error(
        `[${exceptionType}] ${message} | Method: ${method} | Path: ${url} | IP: ${ip} | RequestId: ${requestId} | UserAgent: ${userAgent}`,
        this.isProduction ? undefined : exception.stack,
      );
    } else {
      this.logger.error(
        `[${exceptionType}] Unknown exception occurred | Method: ${method} | Path: ${url} | IP: ${ip} | RequestId: ${requestId} | UserAgent: ${userAgent}`,
        this.isProduction ? undefined : String(exception),
      );
    }

    const errorResponse: ApiResponse<null> = {
      code: BusinessCode.INTERNAL_ERROR,
      message,
      data: null,
    };

    response.setHeader('X-Request-Id', requestId);
    response.status(status).json(errorResponse);
  }

  private generateRequestId(): string {
    return `err_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }
}
