import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { OperateLogService } from './operate-log.service';
import { QueryOperateLogDto } from './dto/query-operate-log.dto';
import { OperateLog } from './entities/operate-log.entity';

@ApiTags('操作日志')
@Controller('operate-logs')
export class OperateLogController {
  constructor(private readonly operateLogService: OperateLogService) {}

  @Get()
  @ApiOperation({ summary: '查询操作日志列表' })
  @ApiResponse({ status: 200, description: '返回操作日志分页列表' })
  async findAll(@Query() query: QueryOperateLogDto): Promise<{
    data: OperateLog[];
    total: number;
    page: number;
    limit: number;
  }> {
    return this.operateLogService.findAll({
      ...query,
      startTime: query.startTime ? new Date(query.startTime) : undefined,
      endTime: query.endTime ? new Date(query.endTime) : undefined,
    });
  }
}
