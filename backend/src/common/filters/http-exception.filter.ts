import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import {
  ApiResponse,
  BusinessCode,
} from '@/common/interfaces/response.interface';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter<HttpException> {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    let message: string;
    if (typeof exceptionResponse === 'string') {
      message = exceptionResponse;
    } else if (
      typeof exceptionResponse === 'object' &&
      exceptionResponse !== null
    ) {
      const resp = exceptionResponse as Record<string, any>;
      if (resp.message) {
        message = Array.isArray(resp.message)
          ? resp.message.join(', ')
          : String(resp.message);
      } else {
        message = exception.message;
      }
    } else {
      message = exception.message;
    }

    const businessCode = this.mapHttpStatusToBusinessCode(status);

    const errorResponse: ApiResponse<null> = {
      code: businessCode,
      message,
      data: null,
    };

    response.status(status).json(errorResponse);
  }

  private mapHttpStatusToBusinessCode(status: number): number {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return BusinessCode.BAD_REQUEST;
      case HttpStatus.UNAUTHORIZED:
        return BusinessCode.UNAUTHORIZED;
      case HttpStatus.FORBIDDEN:
        return BusinessCode.FORBIDDEN;
      case HttpStatus.NOT_FOUND:
        return BusinessCode.NOT_FOUND;
      case HttpStatus.CONFLICT:
        return BusinessCode.CONFLICT;
      default:
        return BusinessCode.INTERNAL_ERROR;
    }
  }
}
