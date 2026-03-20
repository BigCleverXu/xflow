import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { OperateLog } from './entities/operate-log.entity';
import { OperateLogStatus } from './entities/operate-log-status.enum';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class OperateLogService implements OnModuleDestroy {
  private readonly logger = new Logger(OperateLogService.name);
  private readonly logQueue: OperateLog[] = [];
  private readonly maxQueueSize = 1000;
  private readonly flushIntervalMs = 5000;
  private readonly fallbackLogPath = path.join(
    process.cwd(),
    'logs',
    'operate-fallback.log',
  );
  private flushTimer: NodeJS.Timeout | null = null;
  private readonly timeoutMs = 100;

  constructor(private readonly prisma: PrismaService) {
    this.ensureFallbackLogDir();
    this.startFlushTimer();
  }

  private ensureFallbackLogDir(): void {
    const dir = path.dirname(this.fallbackLogPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  async saveLog(log: OperateLog): Promise<void> {
    this.logQueue.push(log);
    if (this.logQueue.length >= this.maxQueueSize) {
      await this.flush();
    }
  }

  async saveLogAsync(log: OperateLog): Promise<void> {
    const timeoutPromise = new Promise<void>((resolve) => {
      setTimeout(() => resolve(), this.timeoutMs);
    });

    const savePromise = (async () => {
      try {
        await this.prisma.operateLog.create({ data: log });
      } catch (error) {
        this.logger.warn(
          `Failed to save operate log to database, using fallback: ${error.message}`,
        );
        this.writeFallbackLog(log);
      }
    })();

    await Promise.race([savePromise, timeoutPromise]);
  }

  private async flush(): Promise<void> {
    if (this.logQueue.length === 0) return;

    const logsToSave = [...this.logQueue];
    this.logQueue.length = 0;

    try {
      await this.prisma.operateLog.createMany({ data: logsToSave });
      this.logger.debug(
        `Flushed ${logsToSave.length} operate logs to database`,
      );
    } catch (error) {
      this.logger.error(`Failed to flush logs to database: ${error.message}`);
      for (const log of logsToSave) {
        this.writeFallbackLog(log);
      }
    }
  }

  private writeFallbackLog(log: OperateLog): void {
    try {
      const logLine =
        JSON.stringify({
          ...log,
          fallbackTime: new Date().toISOString(),
        }) + '\n';
      fs.appendFileSync(this.fallbackLogPath, logLine);
    } catch (error) {
      this.logger.error(`Failed to write fallback log: ${error.message}`);
    }
  }

  private startFlushTimer(): void {
    this.flushTimer = setInterval(() => {
      this.flush().catch((error) => {
        this.logger.error(`Error during flush: ${error.message}`);
      });
    }, this.flushIntervalMs);
  }

  async onModuleDestroy(): Promise<void> {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
    }
    await this.flush();
  }

  async findAll(params: {
    userIp?: string;
    interfacePath?: string;
    module?: string;
    status?: OperateLogStatus;
    startTime?: Date;
    endTime?: Date;
    page?: number;
    limit?: number;
  }): Promise<{
    data: OperateLog[];
    total: number;
    page: number;
    limit: number;
  }> {
    const {
      userIp,
      interfacePath,
      module,
      status,
      startTime,
      endTime,
      page = 1,
      limit = 10,
    } = params;

    const where: any = {};
    if (userIp) where.userIp = { contains: userIp };
    if (interfacePath) where.interfacePath = { contains: interfacePath };
    if (module) where.module = { contains: module };
    if (status) where.status = status;
    if (startTime || endTime) {
      where.operateTime = {};
      if (startTime) where.operateTime.gte = startTime;
      if (endTime) where.operateTime.lte = endTime;
    }

    const [data, total] = await Promise.all([
      this.prisma.operateLog.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { operateTime: 'desc' },
      }),
      this.prisma.operateLog.count({ where }),
    ]);

    const mappedData: OperateLog[] = data.map((item) => ({
      id: item.id,
      userIp: item.userIp || undefined,
      interfacePath: item.interfacePath || undefined,
      httpMethod: item.httpMethod || undefined,
      description: item.description || undefined,
      module: item.module || undefined,
      requestParams: (item.requestParams as Record<string, any>) || undefined,
      responseSummary:
        (item.responseSummary as Record<string, any>) || undefined,
      status: item.status as OperateLogStatus,
      errorMessage: item.errorMessage || undefined,
      operateTime: item.operateTime,
      duration: item.duration,
    }));

    return { data: mappedData, total, page, limit };
  }
}
