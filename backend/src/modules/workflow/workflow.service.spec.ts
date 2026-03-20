import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { PaginationService } from '@/common/services/pagination.service';
import { PrismaService } from '@/prisma/prisma.service';
import { WorkflowExecutionLogService } from '@/modules/workflow-execution-log/workflow-execution-log.service';
import { WorkflowStatusHistoryService } from '@/modules/workflow-status-history/workflow-status-history.service';
import { WorkflowVersionStatus } from '@/modules/workflow-version/entities/workflow-version.entity';
import { CreateWorkflowDto } from './dto/create-workflow.dto';
import { UpdateWorkflowDto } from './dto/update-workflow.dto';
import { Workflow, WorkflowStatus } from './entities/workflow.entity';
import { WorkflowService } from './workflow.service';

describe('WorkflowService', () => {
  let service: WorkflowService;

  const mockWorkflow = {
    id: 'test-uuid-1234',
    name: 'Test Workflow',
    description: 'Test Description',
    status: WorkflowStatus.DRAFT,
    currentVersion: 1,
    latestPublishedVersion: null,
    latestPublishedAt: null,
    instanceId: 'wf_testinstance123',
    creatorId: 'user-uuid-1234',
    creatorName: 'Test User',
    createdAt: '20240101120000000',
    updatedAt: '20240101120000000',
    deletedAt: null,
  } as unknown as Workflow;

  const mockPrismaService: any = {
    workflow: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
    workflowVersion: {
      create: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
    },
    workflowSnapshot: {
      create: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
    },
    workflowExecution: {
      create: jest.fn(),
      update: jest.fn(),
    },
    workflowNodeExecutionLog: {
      create: jest.fn(),
    },
    $transaction: jest.fn((fn: any) => fn(mockPrismaService)),
    findUniqueWithSoftDelete: jest.fn(),
    deleteWithSoftDelete: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn().mockReturnValue('http://localhost:3000'),
  };

  const mockExecutionLogService = {
    create: jest.fn().mockResolvedValue({}),
    resetSequence: jest.fn(),
    getSequence: jest.fn().mockReturnValue(1),
  };

  const mockStatusHistoryService = {
    create: jest.fn(),
  };

  const mockPaginationService = {
    paginate: jest.fn().mockImplementation((model, options) => {
      const page = options.page || 1;
      const limit = options.limit || 10;
      return Promise.resolve({
        items: [],
        total: 0,
        page,
        limit,
        totalPages: 0,
      });
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WorkflowService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: WorkflowStatusHistoryService,
          useValue: mockStatusHistoryService,
        },
        {
          provide: WorkflowExecutionLogService,
          useValue: mockExecutionLogService,
        },
        {
          provide: PaginationService,
          useValue: mockPaginationService,
        },
      ],
    }).compile();

    service = module.get<WorkflowService>(WorkflowService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a workflow with default status, version, and initial snapshot with default nodes', async () => {
      const createDto: CreateWorkflowDto = {
        name: 'New Workflow',
        description: 'New Description',
        creatorId: 'user-uuid-1234',
        creatorName: 'Test User',
      };

      const savedWorkflow = {
        id: 'new-uuid-1234',
        ...createDto,
        instanceId: 'wf_xxxxxxxxxxxxxxxx',
        status: WorkflowStatus.DRAFT,
        currentVersion: 1,
        currentVersionStatus: 'draft',
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: undefined,
      } as unknown as Workflow;

      const savedVersion = {
        id: 'version-uuid-1234',
        workflowId: savedWorkflow.id,
        versionNumber: 1,
        description: '初始版本',
        creatorId: createDto.creatorId,
        creatorName: createDto.creatorName,
        status: WorkflowVersionStatus.DRAFT,
      };

      const expectedDefinition = {
        nodes: [],
        edges: [],
      };

      mockPrismaService.workflow.findFirst.mockResolvedValue(null);
      mockPrismaService.workflow.create.mockResolvedValue(savedWorkflow);
      mockPrismaService.workflowVersion.create.mockResolvedValue(savedVersion);
      mockPrismaService.workflowSnapshot.create.mockResolvedValue({
        workflowId: savedWorkflow.id,
        versionId: savedVersion.id,
        definition: expectedDefinition,
      });

      const result = await service.create(createDto);

      expect(result.status).toBe(WorkflowStatus.DRAFT);
      expect(result.currentVersion).toBe(1);
    });

    it('should throw BadRequestException if workflow name already exists', async () => {
      const createDto: CreateWorkflowDto = {
        name: 'Existing Workflow',
        description: 'New Description',
        creatorId: 'user-uuid-1234',
        creatorName: 'Test User',
      };

      mockPrismaService.workflow.findFirst.mockResolvedValue({
        id: 'existing-uuid',
        name: 'Existing Workflow',
      });

      await expect(service.create(createDto)).rejects.toThrow(
        BadRequestException,
      );
      expect(mockPrismaService.workflow.findFirst).toHaveBeenCalledWith({
        where: {
          name: 'Existing Workflow',
          deletedAt: null,
        },
      });
    });
  });

  describe('findAll', () => {
    it('should return paginated workflows', async () => {
      mockPaginationService.paginate.mockResolvedValue({
        items: [mockWorkflow],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(result.items).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBe(1);
    });

    it('should filter by creatorId', async () => {
      mockPaginationService.paginate.mockResolvedValue({
        items: [mockWorkflow],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });

      await service.findAll({
        page: 1,
        limit: 10,
        creatorId: 'user-uuid-1234',
      });

      expect(mockPaginationService.paginate).toHaveBeenCalledWith(
        mockPrismaService.workflow,
        expect.objectContaining({
          where: { creatorId: 'user-uuid-1234', deletedAt: null },
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should return a workflow by id', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        mockWorkflow,
      );

      const result = await service.findOne('test-uuid-1234');

      expect(mockPrismaService.findUniqueWithSoftDelete).toHaveBeenCalledWith(
        'workflow',
        { where: { id: 'test-uuid-1234' } },
      );
      expect(result).toEqual(mockWorkflow);
    });

    it('should throw NotFoundException if workflow not found', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a workflow', async () => {
      const updateDto: UpdateWorkflowDto = { name: 'Updated Workflow' };
      const updatedWorkflow = { ...mockWorkflow, ...updateDto };

      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        mockWorkflow,
      );
      mockPrismaService.workflow.findFirst.mockResolvedValue(null);
      mockPrismaService.workflow.update.mockResolvedValue(updatedWorkflow);

      const result = await service.update('test-uuid-1234', updateDto);

      expect(mockPrismaService.findUniqueWithSoftDelete).toHaveBeenCalled();
      expect(mockPrismaService.workflow.update).toHaveBeenCalled();
      expect(result.name).toBe('Updated Workflow');
    });

    it('should throw NotFoundException if workflow not found', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(null);

      await expect(
        service.update('non-existent-id', { name: 'Updated' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if updating name to an existing one', async () => {
      const updateDto: UpdateWorkflowDto = { name: 'Existing Workflow' };

      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        mockWorkflow,
      );
      mockPrismaService.workflow.findFirst.mockResolvedValue({
        id: 'another-uuid',
        name: 'Existing Workflow',
      });

      await expect(service.update('test-uuid-1234', updateDto)).rejects.toThrow(
        BadRequestException,
      );
      expect(mockPrismaService.workflow.findFirst).toHaveBeenCalledWith({
        where: {
          name: 'Existing Workflow',
          deletedAt: null,
          NOT: { id: 'test-uuid-1234' },
        },
      });
    });

    it('should allow updating name to the same name', async () => {
      const updateDto: UpdateWorkflowDto = { name: 'Test Workflow' };
      const updatedWorkflow = { ...mockWorkflow, ...updateDto };

      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        mockWorkflow,
      );
      mockPrismaService.workflow.findFirst.mockResolvedValue(null);
      mockPrismaService.workflow.update.mockResolvedValue(updatedWorkflow);

      const result = await service.update('test-uuid-1234', updateDto);

      expect(mockPrismaService.workflow.findFirst).toHaveBeenCalledWith({
        where: {
          name: 'Test Workflow',
          deletedAt: null,
          NOT: { id: 'test-uuid-1234' },
        },
      });
      expect(result.name).toBe('Test Workflow');
    });
  });

  describe('remove', () => {
    it('should soft delete a workflow', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        mockWorkflow,
      );
      mockPrismaService.deleteWithSoftDelete.mockResolvedValue({
        ...mockWorkflow,
        deletedAt: new Date('2024-01-01T12:00:00.000Z'),
      });

      await service.remove('test-uuid-1234');

      expect(mockPrismaService.findUniqueWithSoftDelete).toHaveBeenCalled();
      expect(mockPrismaService.deleteWithSoftDelete).toHaveBeenCalledWith(
        'workflow',
        { where: { id: 'test-uuid-1234' } },
      );
    });

    it('should throw NotFoundException if workflow not found', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(null);

      await expect(service.remove('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findByInstanceId', () => {
    it('should return a workflow by instanceId', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        mockWorkflow,
      );

      const result = await service.findByInstanceId('wf_testinstance123');

      expect(mockPrismaService.findUniqueWithSoftDelete).toHaveBeenCalledWith(
        'workflow',
        { where: { instanceId: 'wf_testinstance123' } },
      );
      expect(result).toEqual(mockWorkflow);
    });

    it('should throw NotFoundException if workflow not found by instanceId', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(null);

      await expect(
        service.findByInstanceId('non-existent-instance-id'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('publish', () => {
    it('should publish a workflow successfully', async () => {
      const workflowToPublish = {
        ...mockWorkflow,
        status: WorkflowStatus.DRAFT,
        currentVersion: 1,
      };

      const targetVersion = {
        id: 'version-uuid-1234',
        workflowId: workflowToPublish.id,
        versionNumber: 1,
        status: WorkflowVersionStatus.DRAFT,
        creatorId: 'user-uuid-1234',
        creatorName: 'Test User',
      };

      const publishedVersion = {
        ...targetVersion,
        status: WorkflowVersionStatus.PUBLISHED,
      };

      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        workflowToPublish,
      );
      mockPrismaService.workflowVersion.findFirst
        .mockResolvedValueOnce(targetVersion)
        .mockResolvedValueOnce(null);
      mockPrismaService.workflowVersion.update.mockResolvedValue(
        publishedVersion,
      );
      mockPrismaService.workflow.update.mockResolvedValue({
        ...workflowToPublish,
        status: WorkflowStatus.PUBLISHED,
        currentVersionStatus: 'published',
        latestPublishedVersion: 1,
      });
      mockStatusHistoryService.create.mockResolvedValue({});

      await service.publish('test-uuid-1234');

      expect(mockPrismaService.findUniqueWithSoftDelete).toHaveBeenCalled();
    });

    it('should throw NotFoundException if workflow not found', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(null);

      await expect(service.publish('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw NotFoundException if version not found', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        mockWorkflow,
      );
      mockPrismaService.workflowVersion.findFirst.mockResolvedValue(null);

      await expect(service.publish('test-uuid-1234')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException if version already published', async () => {
      const workflowToPublish = {
        ...mockWorkflow,
        status: WorkflowStatus.DRAFT,
        currentVersion: 1,
      };

      const targetVersion = {
        id: 'version-uuid-1234',
        workflowId: workflowToPublish.id,
        versionNumber: 1,
        status: WorkflowVersionStatus.PUBLISHED,
      };

      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        workflowToPublish,
      );
      mockPrismaService.workflowVersion.findFirst.mockResolvedValue(
        targetVersion,
      );

      await expect(service.publish('test-uuid-1234')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should replace existing published version when publishing new version', async () => {
      const workflowToPublish = {
        ...mockWorkflow,
        status: WorkflowStatus.PUBLISHED,
        currentVersion: 2,
        latestPublishedVersion: 1,
      };

      const currentPublishedVersion = {
        id: 'old-version-uuid',
        workflowId: workflowToPublish.id,
        versionNumber: 1,
        status: WorkflowVersionStatus.PUBLISHED,
      };

      const targetVersion = {
        id: 'version-uuid-1234',
        workflowId: workflowToPublish.id,
        versionNumber: 2,
        status: WorkflowVersionStatus.DRAFT,
        creatorId: 'user-uuid-1234',
        creatorName: 'Test User',
      };

      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        workflowToPublish,
      );
      mockPrismaService.workflowVersion.findFirst
        .mockResolvedValueOnce(targetVersion)
        .mockResolvedValueOnce(currentPublishedVersion);
      mockPrismaService.workflowVersion.update.mockResolvedValue({});
      mockPrismaService.workflow.update.mockResolvedValue({});
      mockStatusHistoryService.create.mockResolvedValue({});

      await service.publish('test-uuid-1234', 2);

      expect(mockPrismaService.workflowVersion.update).toHaveBeenCalledTimes(2);
    });
  });

  describe('getExecutionInfo', () => {
    it('should return execution info for a workflow', async () => {
      const workflowWithVersion = {
        ...mockWorkflow,
        currentVersion: 2,
        latestPublishedVersion: 1,
      };

      const publishedVersion = {
        id: 'version-uuid-1234',
        workflowId: workflowWithVersion.id,
        versionNumber: 1,
        status: 'published',
      };

      const snapshot = {
        versionId: publishedVersion.id,
        definition: {
          nodes: [
            {
              id: 'start-node-id',
              type: 'start-node',
              properties: {
                inputVariables: [
                  {
                    id: 'var1',
                    name: 'input1',
                    type: 'string',
                    required: true,
                  },
                ],
              },
            },
            {
              id: 'end-node-id',
              type: 'end-node',
              properties: {
                outputVariables: [
                  { id: 'var2', name: 'output1', type: 'string' },
                ],
              },
            },
          ],
          edges: [],
        },
      };

      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        workflowWithVersion,
      );
      mockPrismaService.workflowVersion.findFirst.mockResolvedValue(
        publishedVersion,
      );
      mockPrismaService.workflowSnapshot.findFirst.mockResolvedValue(snapshot);

      const result = await service.getExecutionInfo('test-uuid-1234');

      expect(result.workflowId).toBe('test-uuid-1234');
      expect(result.executionUrl).toContain('/workflow/test-uuid-1234/execute');
      expect(result.inputVariables).toHaveLength(1);
      expect(result.outputVariables).toHaveLength(1);
    });

    it('should throw NotFoundException if workflow not found', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(null);

      await expect(service.getExecutionInfo('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException if workflow has no published version', async () => {
      const workflowWithoutPublished = {
        ...mockWorkflow,
        latestPublishedVersion: null,
      };
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        workflowWithoutPublished,
      );

      await expect(service.getExecutionInfo('test-uuid-1234')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw NotFoundException if published version not found', async () => {
      const workflowWithPublished = {
        ...mockWorkflow,
        latestPublishedVersion: 1,
      };
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        workflowWithPublished,
      );
      mockPrismaService.workflowVersion.findFirst.mockResolvedValue(null);

      await expect(service.getExecutionInfo('test-uuid-1234')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw NotFoundException if snapshot not found', async () => {
      const workflowWithPublished = {
        ...mockWorkflow,
        latestPublishedVersion: 1,
      };
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        workflowWithPublished,
      );
      mockPrismaService.workflowVersion.findFirst.mockResolvedValue({
        id: 'version-uuid',
        status: 'published',
      });
      mockPrismaService.workflowSnapshot.findFirst.mockResolvedValue(null);

      await expect(service.getExecutionInfo('test-uuid-1234')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should handle workflow without start and end nodes', async () => {
      const workflowWithPublished = {
        ...mockWorkflow,
        latestPublishedVersion: 1,
      };
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        workflowWithPublished,
      );
      mockPrismaService.workflowVersion.findFirst.mockResolvedValue({
        id: 'version-uuid',
        status: 'published',
      });
      mockPrismaService.workflowSnapshot.findFirst.mockResolvedValue({
        definition: { nodes: [], edges: [] },
      });

      const result = await service.getExecutionInfo('test-uuid-1234');

      expect(result.inputVariables).toEqual([]);
      expect(result.outputVariables).toEqual([]);
    });
  });

  describe('findAll with filters', () => {
    it('should filter by name', async () => {
      mockPaginationService.paginate.mockResolvedValue({
        items: [mockWorkflow],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });

      await service.findAll({
        page: 1,
        limit: 10,
        name: 'Test',
      });

      expect(mockPaginationService.paginate).toHaveBeenCalledWith(
        mockPrismaService.workflow,
        expect.objectContaining({
          where: expect.objectContaining({
            name: { contains: 'Test' },
          }),
        }),
      );
    });
  });
});
