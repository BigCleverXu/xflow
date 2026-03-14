import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { WorkflowSnapshot } from '@/modules/workflow-snapshot/entities/workflow-snapshot.entity';
import { WorkflowVersionStatus } from '@/modules/workflow-version/entities/workflow-version.entity';
import { CreateWorkflowSnapshotDto } from '@/modules/workflow-snapshot/dto/create-workflow-snapshot.dto';
import { PrismaService } from '@/prisma/prisma.service';

@Injectable()
export class WorkflowSnapshotService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    createDto: CreateWorkflowSnapshotDto,
  ): Promise<WorkflowSnapshot> {
    if (createDto.versionId) {
      const existingSnapshot = await this.prisma.workflowSnapshot.findFirst({
        where: { versionId: createDto.versionId },
      });
      if (existingSnapshot) {
        return this.prisma.workflowSnapshot.update({
          where: { id: existingSnapshot.id },
          data: {
            definition: createDto.definition,
            workflowId: createDto.workflowId,
          },
        }) as Promise<WorkflowSnapshot>;
      }
    }

    return this.prisma.workflowSnapshot.create({
      data: {
        versionId: createDto.versionId,
        workflowId: createDto.workflowId,
        definition: createDto.definition,
      },
    }) as Promise<WorkflowSnapshot>;
  }

  async saveDraft(
    workflowId: string,
    definition: Record<string, any>,
    versionId?: string,
  ): Promise<WorkflowSnapshot> {
    const workflow = await this.prisma.workflow.findUnique({
      where: { id: workflowId },
    });
    if (!workflow) {
      throw new NotFoundException(`工作流 ${workflowId} 不存在`);
    }

    if (versionId) {
      const version = await this.prisma.workflowVersion.findUnique({
        where: { id: versionId },
      });
      if (!version) {
        throw new NotFoundException(`版本 ${versionId} 不存在`);
      }
      if (version.status === WorkflowVersionStatus.PUBLISHED) {
        throw new BadRequestException('已发布的版本无法保存');
      }

      const existingSnapshot = await this.prisma.workflowSnapshot.findFirst({
        where: { versionId },
      });

      if (existingSnapshot) {
        return this.prisma.workflowSnapshot.update({
          where: { id: existingSnapshot.id },
          data: { definition },
        }) as Promise<WorkflowSnapshot>;
      }

      return this.prisma.workflowSnapshot.create({
        data: {
          workflowId,
          versionId,
          definition,
        },
      }) as Promise<WorkflowSnapshot>;
    }

    const existingDraft = await this.prisma.workflowSnapshot.findFirst({
      where: { workflowId, versionId: null },
    });

    if (existingDraft) {
      return this.prisma.workflowSnapshot.update({
        where: { id: existingDraft.id },
        data: { definition },
      }) as Promise<WorkflowSnapshot>;
    }

    return this.prisma.workflowSnapshot.create({
      data: {
        workflowId,
        definition,
      },
    }) as Promise<WorkflowSnapshot>;
  }

  async getDraft(workflowId: string): Promise<WorkflowSnapshot | null> {
    return this.prisma.workflowSnapshot.findFirst({
      where: { workflowId, versionId: null },
    }) as Promise<WorkflowSnapshot | null>;
  }

  async findByVersion(versionId: string): Promise<WorkflowSnapshot | null> {
    return this.prisma.workflowSnapshot.findFirst({
      where: { versionId },
      include: {
        version: true,
        workflow: true,
      },
    }) as Promise<WorkflowSnapshot | null>;
  }

  async findByWorkflow(workflowId: string): Promise<WorkflowSnapshot[]> {
    return this.prisma.workflowSnapshot.findMany({
      where: { workflowId },
      include: {
        version: true,
      },
      orderBy: { createdAt: 'desc' },
    }) as Promise<WorkflowSnapshot[]>;
  }

  async findOne(id: string): Promise<WorkflowSnapshot> {
    const snapshot = await this.prisma.workflowSnapshot.findUnique({
      where: { id },
      include: {
        version: true,
        workflow: true,
      },
    });
    if (!snapshot) {
      throw new NotFoundException(`Workflow snapshot with id ${id} not found`);
    }
    return snapshot as WorkflowSnapshot;
  }

  async restore(versionId: string): Promise<Record<string, any>> {
    const snapshot = await this.prisma.workflowSnapshot.findFirst({
      where: { versionId },
      include: {
        version: true,
        workflow: true,
      },
    });
    if (!snapshot) {
      throw new NotFoundException(
        `Workflow snapshot for version ${versionId} not found`,
      );
    }
    return snapshot.definition as Record<string, any>;
  }
}
