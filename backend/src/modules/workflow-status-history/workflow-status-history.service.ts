import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateWorkflowStatusHistoryDto } from '@/modules/workflow-status-history/dto/create-workflow-status-history.dto';

@Injectable()
export class WorkflowStatusHistoryService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    workflowId: string,
    createDto: CreateWorkflowStatusHistoryDto,
    tx?: Prisma.TransactionClient,
  ) {
    return (tx || this.prisma).workflowStatusHistory.create({
      data: {
        ...createDto,
        workflowId,
      },
    });
  }
}
