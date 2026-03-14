import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { WorkflowStatusHistoryService } from '@/modules/workflow-status-history/workflow-status-history.service';
import {
  CurrentVersionStatus,
  WorkflowStatus,
} from '@/modules/workflow/entities/workflow.entity';
import { CreateWorkflowVersionDto } from '@/modules/workflow-version/dto/create-workflow-version.dto';
import {
  WorkflowVersion,
  WorkflowVersionStatus,
} from '@/modules/workflow-version/entities/workflow-version.entity';

@Injectable()
export class WorkflowVersionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly statusHistoryService: WorkflowStatusHistoryService,
  ) {}

  async create(
    workflowId: string,
    createWorkflowVersionDto: CreateWorkflowVersionDto,
  ): Promise<WorkflowVersion> {
    const workflow = await this.prisma.findUniqueWithSoftDelete('workflow', {
      where: { id: workflowId },
    });

    if (!workflow) {
      throw new NotFoundException(`工作流 ${workflowId} 不存在`);
    }

    return await this.prisma.$transaction(async (tx) => {
      const latestVersion = await tx.workflowVersion.findFirst({
        where: { workflowId },
        orderBy: { versionNumber: 'desc' },
      });

      const nextVersionNumber = latestVersion
        ? latestVersion.versionNumber + 1
        : 1;

      const existingVersion = await tx.workflowVersion.findFirst({
        where: {
          workflowId,
          versionNumber: createWorkflowVersionDto.versionNumber,
        },
      });

      if (existingVersion) {
        throw new BadRequestException(
          `版本号 ${createWorkflowVersionDto.versionNumber} 已存在`,
        );
      }

      const savedVersion = await tx.workflowVersion.create({
        data: {
          workflowId,
          versionNumber:
            createWorkflowVersionDto.versionNumber || nextVersionNumber,
          description: createWorkflowVersionDto.description,
          creatorId: createWorkflowVersionDto.creatorId,
          creatorName: createWorkflowVersionDto.creatorName,
          status: WorkflowVersionStatus.DRAFT,
        },
      });

      await tx.workflow.update({
        where: { id: workflowId },
        data: {
          currentVersion: savedVersion.versionNumber,
          currentVersionStatus: CurrentVersionStatus.DRAFT,
        },
      });

      return savedVersion as WorkflowVersion;
    });
  }

  async findByWorkflow(workflowId: string): Promise<WorkflowVersion[]> {
    const workflow = await this.prisma.findUniqueWithSoftDelete('workflow', {
      where: { id: workflowId },
    });

    if (!workflow) {
      throw new NotFoundException(`工作流 ${workflowId} 不存在`);
    }

    return (await this.prisma.workflowVersion.findMany({
      where: { workflowId },
      orderBy: { versionNumber: 'desc' },
    })) as WorkflowVersion[];
  }

  async findOne(id: string): Promise<WorkflowVersion> {
    const version = await this.prisma.workflowVersion.findUnique({
      where: { id },
      include: { workflow: true },
    });

    if (!version) {
      throw new NotFoundException(`版本 ${id} 不存在`);
    }

    return version as WorkflowVersion;
  }

  async findLatest(workflowId: string): Promise<WorkflowVersion> {
    const workflow = await this.prisma.findUniqueWithSoftDelete('workflow', {
      where: { id: workflowId },
    });

    if (!workflow) {
      throw new NotFoundException(`工作流 ${workflowId} 不存在`);
    }

    const latestVersion = await this.prisma.workflowVersion.findFirst({
      where: { workflowId },
      orderBy: { versionNumber: 'desc' },
    });

    if (!latestVersion) {
      throw new NotFoundException(`工作流 ${workflowId} 没有任何版本`);
    }

    return latestVersion as WorkflowVersion;
  }

  async findPublished(workflowId: string): Promise<WorkflowVersion | null> {
    const workflow = await this.prisma.findUniqueWithSoftDelete('workflow', {
      where: { id: workflowId },
    });

    if (!workflow) {
      throw new NotFoundException(`工作流 ${workflowId} 不存在`);
    }

    const publishedVersion = await this.prisma.workflowVersion.findFirst({
      where: { workflowId, status: WorkflowVersionStatus.PUBLISHED },
      orderBy: { createdAt: 'desc' },
    });

    return publishedVersion as WorkflowVersion | null;
  }

  async rollback(
    workflowId: string,
    versionNumber: number,
  ): Promise<Record<string, any>> {
    const workflow = await this.prisma.findUniqueWithSoftDelete('workflow', {
      where: { id: workflowId },
    });

    if (!workflow) {
      throw new NotFoundException(`工作流 ${workflowId} 不存在`);
    }

    const targetVersion = await this.prisma.workflowVersion.findFirst({
      where: { workflowId, versionNumber },
    });

    if (!targetVersion) {
      throw new NotFoundException(
        `工作流 ${workflowId} 不存在版本号 ${versionNumber}`,
      );
    }

    const snapshot = await this.prisma.workflowSnapshot.findFirst({
      where: { versionId: targetVersion.id },
    });

    if (!snapshot) {
      throw new NotFoundException(`版本 ${versionNumber} 没有对应的快照数据`);
    }

    return await this.prisma.$transaction(async (tx) => {
      await tx.workflow.update({
        where: { id: workflowId },
        data: { currentVersion: versionNumber },
      });

      return snapshot.definition as Record<string, any>;
    });
  }

  async copyVersion(
    workflowId: string,
    versionNumber: number,
  ): Promise<WorkflowVersion> {
    const workflow = await this.prisma.findUniqueWithSoftDelete('workflow', {
      where: { id: workflowId },
    });

    if (!workflow) {
      throw new NotFoundException(`工作流 ${workflowId} 不存在`);
    }

    const sourceVersion = await this.prisma.workflowVersion.findFirst({
      where: { workflowId, versionNumber },
    });

    if (!sourceVersion) {
      throw new NotFoundException(
        `工作流 ${workflowId} 不存在版本号 ${versionNumber}`,
      );
    }

    const sourceSnapshot = await this.prisma.workflowSnapshot.findFirst({
      where: { versionId: sourceVersion.id },
    });

    if (!sourceSnapshot) {
      throw new NotFoundException(`版本 ${versionNumber} 没有对应的快照数据`);
    }

    return await this.prisma.$transaction(async (tx) => {
      const latestVersion = await tx.workflowVersion.findFirst({
        where: { workflowId },
        orderBy: { versionNumber: 'desc' },
      });

      const newVersionNumber = latestVersion
        ? latestVersion.versionNumber + 1
        : 1;

      const savedVersion = await tx.workflowVersion.create({
        data: {
          workflowId,
          versionNumber: newVersionNumber,
          description: `从版本 ${versionNumber} 复制`,
          creatorId: sourceVersion.creatorId,
          creatorName: sourceVersion.creatorName,
          status: WorkflowVersionStatus.DRAFT,
        },
      });

      await tx.workflowSnapshot.create({
        data: {
          versionId: savedVersion.id,
          workflowId,
          definition: sourceSnapshot.definition as Record<string, any>,
        },
      });

      await tx.workflow.update({
        where: { id: workflowId },
        data: {
          status: WorkflowStatus.DRAFT,
          currentVersion: newVersionNumber,
          currentVersionStatus: CurrentVersionStatus.DRAFT,
        },
      });

      return savedVersion as WorkflowVersion;
    });
  }
}
