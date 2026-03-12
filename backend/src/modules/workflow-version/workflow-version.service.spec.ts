import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { WorkflowVersionService } from './workflow-version.service';
import {
  WorkflowVersion,
  WorkflowVersionStatus,
} from './entities/workflow-version.entity';
import { Workflow, WorkflowStatus } from '../workflow/entities/workflow.entity';
import { WorkflowSnapshot } from '../workflow-snapshot/entities/workflow-snapshot.entity';
import { CreateWorkflowVersionDto } from './dto/create-workflow-version.dto';
import { WorkflowStatusHistoryService } from '../workflow-status-history/workflow-status-history.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('WorkflowVersionService', () => {
  let service: WorkflowVersionService;
  let module: TestingModule;

  const mockWorkflowId = 'test-workflow-id';
  const mockVersionId = 'test-version-id';
  const mockUserId = 'test-user-id';
  const mockUserName = 'test-user';

  const mockWorkflow = {
    id: mockWorkflowId,
    name: 'Test Workflow',
    description: 'Test Description',
    currentVersion: 1,
    creatorId: mockUserId,
    creatorName: mockUserName,
  } as Workflow;

  const mockWorkflowVersion = {
    id: mockVersionId,
    workflowId: mockWorkflowId,
    versionNumber: 1,
    description: 'Version 1',
    creatorId: mockUserId,
    creatorName: mockUserName,
    status: WorkflowVersionStatus.DRAFT,
    createdAt: new Date(),
  } as WorkflowVersion;

  const mockWorkflowSnapshot = {
    id: 'snapshot-id',
    versionId: mockVersionId,
    workflowId: mockWorkflowId,
    definition: { nodes: [], edges: [] },
    createdAt: new Date(),
    version: null as unknown as WorkflowVersion,
    workflow: null,
  } as unknown as WorkflowSnapshot;

  const mockCreateDto: CreateWorkflowVersionDto = {
    workflowId: mockWorkflowId,
    versionNumber: 1,
    description: 'Test Version',
    creatorId: mockUserId,
    creatorName: mockUserName,
  };

  const mockPrismaService: any = {
    workflow: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
    },
    workflowVersion: {
      create: jest.fn(),
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
    },
    workflowSnapshot: {
      create: jest.fn(),
      findFirst: jest.fn(),
    },
    $transaction: jest.fn((fn: any) => fn(mockPrismaService)),
    findUniqueWithSoftDelete: jest.fn(),
  };

  beforeEach(async () => {
    module = await Test.createTestingModule({
      providers: [
        WorkflowVersionService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: WorkflowStatusHistoryService,
          useValue: {
            create: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<WorkflowVersionService>(WorkflowVersionService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('应该成功创建新版本', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        mockWorkflow,
      );
      mockPrismaService.workflowVersion.findFirst
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(null);
      mockPrismaService.workflowVersion.create.mockResolvedValue(
        mockWorkflowVersion,
      );
      mockPrismaService.workflow.update.mockResolvedValue(mockWorkflow);

      await service.create(mockWorkflowId, mockCreateDto);

      expect(mockPrismaService.findUniqueWithSoftDelete).toHaveBeenCalledWith(
        'workflow',
        { where: { id: mockWorkflowId } },
      );
    });

    it('工作流不存在时应该抛出 NotFoundException', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(null);

      await expect(
        service.create(mockWorkflowId, mockCreateDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('findByWorkflow', () => {
    it('应该返回工作流的所有版本', async () => {
      const mockVersions = [mockWorkflowVersion];
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        mockWorkflow,
      );
      mockPrismaService.workflowVersion.findMany.mockResolvedValue(
        mockVersions,
      );

      const result = await service.findByWorkflow(mockWorkflowId);

      expect(result).toEqual(mockVersions);
    });

    it('工作流不存在时应该抛出 NotFoundException', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(null);

      await expect(service.findByWorkflow(mockWorkflowId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findOne', () => {
    it('应该返回指定版本', async () => {
      mockPrismaService.workflowVersion.findUnique.mockResolvedValue(
        mockWorkflowVersion,
      );

      const result = await service.findOne(mockVersionId);

      expect(result).toEqual(mockWorkflowVersion);
    });

    it('版本不存在时应该抛出 NotFoundException', async () => {
      mockPrismaService.workflowVersion.findUnique.mockResolvedValue(null);

      await expect(service.findOne(mockVersionId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findLatest', () => {
    it('应该返回最新版本', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        mockWorkflow,
      );
      mockPrismaService.workflowVersion.findFirst.mockResolvedValue(
        mockWorkflowVersion,
      );

      const result = await service.findLatest(mockWorkflowId);

      expect(result).toEqual(mockWorkflowVersion);
    });

    it('工作流不存在时应该抛出 NotFoundException', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(null);

      await expect(service.findLatest(mockWorkflowId)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('工作流没有任何版本时应该抛出 NotFoundException', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        mockWorkflow,
      );
      mockPrismaService.workflowVersion.findFirst.mockResolvedValue(null);

      await expect(service.findLatest(mockWorkflowId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('rollback', () => {
    it('应该成功回溯版本并返回快照定义', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        mockWorkflow,
      );
      mockPrismaService.workflowVersion.findFirst.mockResolvedValue(
        mockWorkflowVersion,
      );
      mockPrismaService.workflowSnapshot.findFirst.mockResolvedValue(
        mockWorkflowSnapshot,
      );
      mockPrismaService.workflow.update.mockResolvedValue(mockWorkflow);

      const result = await service.rollback(mockWorkflowId, 1);

      expect(result).toEqual(mockWorkflowSnapshot.definition);
    });

    it('工作流不存在时应该抛出 NotFoundException', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(null);

      await expect(service.rollback(mockWorkflowId, 1)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('版本不存在时应该抛出 NotFoundException', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        mockWorkflow,
      );
      mockPrismaService.workflowVersion.findFirst.mockResolvedValue(null);

      await expect(service.rollback(mockWorkflowId, 999)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('快照不存在时应该抛出 NotFoundException', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        mockWorkflow,
      );
      mockPrismaService.workflowVersion.findFirst.mockResolvedValue(
        mockWorkflowVersion,
      );
      mockPrismaService.workflowSnapshot.findFirst.mockResolvedValue(null);

      await expect(service.rollback(mockWorkflowId, 1)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('WorkflowVersion Entity Status', () => {
    it('版本状态应该是枚举值之一', () => {
      expect(Object.values(WorkflowVersionStatus)).toContain(
        WorkflowVersionStatus.DRAFT,
      );
      expect(Object.values(WorkflowVersionStatus)).toContain(
        WorkflowVersionStatus.PUBLISHED,
      );
      expect(Object.values(WorkflowVersionStatus)).toContain(
        WorkflowVersionStatus.HISTORY,
      );
      expect(Object.values(WorkflowVersionStatus)).toHaveLength(3);
    });
  });
});
