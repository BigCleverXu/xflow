import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { OperateLogService } from './operate-log.service';
import { OperateLogController } from './operate-log.controller';
import { OperateLogAspect } from '@/common/aspect/operate-log.aspect';

@Module({
  controllers: [OperateLogController],
  providers: [
    OperateLogService,
    {
      provide: APP_INTERCEPTOR,
      useClass: OperateLogAspect,
    },
  ],
  exports: [OperateLogService],
})
export class OperateLogModule {}
