import {
  Injectable,
  Logger,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Request } from 'express';
import {
  OPERATE_LOG_KEY,
  OperateLogOptions,
} from '@/common/annotations/operate-log.decorator';
import { OperateLogService } from '@/modules/operate-log/operate-log.service';
import { OperateLog } from '@/modules/operate-log/entities/operate-log.entity';
import { OperateLogStatus } from '@/modules/operate-log/entities/operate-log-status.enum';

@Injectable()
export class OperateLogAspect implements NestInterceptor {
  private readonly logger = new Logger(OperateLogAspect.name);

  constructor(
    private readonly reflector: Reflector,
    private readonly operateLogService: OperateLogService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const operateLogOptions = this.reflector.get<OperateLogOptions>(
      OPERATE_LOG_KEY,
      context.getHandler(),
    );

    if (!operateLogOptions) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest<Request>();
    const ip = request.ip || 'unknown';
    const path = request.path || '';
    const method = request.method || 'UNKNOWN';
    const requestParams = method === 'GET' ? request.query : request.body;
    const operateLogOptionsFinal = operateLogOptions;
    const startTime = Date.now();

    return next.handle().pipe(
      tap((responseBody) => {
        const duration = Date.now() - startTime;
        const log = this.buildLog(
          operateLogOptionsFinal,
          ip,
          path,
          method,
          requestParams,
          responseBody,
          OperateLogStatus.SUCCESS,
          undefined,
          duration,
        );
        this.operateLogService.saveLogAsync(log).catch((error) => {
          this.logger.warn(`Failed to save operate log: ${error.message}`);
        });
      }),
      catchError((error) => {
        const duration = Date.now() - startTime;
        const log = this.buildLog(
          operateLogOptionsFinal,
          ip,
          path,
          method,
          requestParams,
          undefined,
          OperateLogStatus.FAIL,
          error.message,
          duration,
        );
        this.operateLogService.saveLogAsync(log).catch((err) => {
          this.logger.warn(`Failed to save operate log: ${err.message}`);
        });
        return throwError(() => error);
      }),
    );
  }

  private buildLog(
    options: OperateLogOptions,
    ip: string,
    interfacePath: string,
    httpMethod: string,
    requestParams: any,
    responseBody: any,
    status: OperateLogStatus,
    errorMessage: string | undefined,
    duration: number,
  ): OperateLog {
    const log = new OperateLog();
    log.userIp = ip;
    log.interfacePath = interfacePath;
    log.httpMethod = httpMethod;
    log.description = options.description;
    log.module = options.module || 'default';
    log.requestParams = requestParams || undefined;
    log.responseSummary = responseBody || undefined;
    log.status = status;
    log.errorMessage = errorMessage || '';
    log.duration = duration;
    log.operateTime = new Date();
    return log;
  }
}
