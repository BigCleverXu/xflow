import { BadRequestException, NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Test, TestingModule } from '@nestjs/testing';
import { PaginationService } from '@/common/services/pagination.service';
import { PrismaService } from '@/prisma/prisma.service';
import {
  WorkflowVersion,
  WorkflowVersionStatus,
} from '@/modules/workflow-version/entities/workflow-version.entity';
import { Workflow } from '@/modules/workflow/entities/workflow.entity';
import { CreateWorkflowExecutionDto } from '@/modules/workflow-execution/dto/create-workflow-execution.dto';
import {
  ExecutionStatus,
  WorkflowExecution,
} from '@/modules/workflow-execution/entities/workflow-execution.entity';
import { WorkflowExecutionService } from '@/modules/workflow-execution/workflow-execution.service';

describe('WorkflowExecutionService', () => {
  let service: WorkflowExecutionService;

  const mockWorkflowId = 'workflow-uuid-1234';
  const mockExecutionId = 'execution-uuid-1234';
  const mockVersionId = 'version-uuid-1234';

  const createMockWorkflow = (): Workflow =>
    ({
      id: mockWorkflowId,
      name: 'Test Workflow',
      description: 'Test Description',
      status: 'published' as any,
      currentVersion: 1,
      creatorId: 'user-123',
      creatorName: 'Test User',
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
    }) as unknown as Workflow;

  const createMockVersion = (
    overrides?: Partial<WorkflowVersion>,
  ): WorkflowVersion =>
    ({
      id: mockVersionId,
      workflowId: mockWorkflowId,
      versionNumber: 1,
      description: 'Test Version',
      creatorId: 'user-123',
      creatorName: 'Test User',
      status: WorkflowVersionStatus.PUBLISHED,
      createdAt: new Date(),
      ...overrides,
    }) as WorkflowVersion;

  const createMockExecution = (
    overrides?: Partial<WorkflowExecution>,
  ): WorkflowExecution => ({
    id: mockExecutionId,
    workflowId: mockWorkflowId,
    versionNumber: 1,
    status: ExecutionStatus.PENDING,
    startTime: undefined as unknown as string,
    endTime: undefined as unknown as string,
    executorId: 'user-123',
    executorName: 'Test User',
    resultSummary: undefined as unknown as string,
    errorMessage: undefined as unknown as string,
    currentNodeId: undefined as unknown as string,
    previousNodeId: undefined as unknown as string,
    currentNodeText: undefined as unknown as string,
    completedNodes: 0,
    totalNodes: 0,
    inputVariables: undefined as unknown as Record<string, any>,
    skipPublishCheck: false,
    createdAt: new Date('2024-01-01T12:00:00.000Z'),
    workflow: createMockWorkflow(),
    ...overrides,
  });

  const mockCreateDto: CreateWorkflowExecutionDto = {
    workflowId: mockWorkflowId,
    versionNumber: 1,
    executorId: 'user-123',
    executorName: 'Test User',
    skipPublishCheck: false,
  };

  const mockPrismaService = {
    workflowExecution: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
    workflow: {
      findUnique: jest.fn(),
    },
    workflowVersion: {
      findFirst: jest.fn(),
    },
    workflowExecutionLog: {
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
    },
    findUniqueWithSoftDelete: jest.fn(),
  };

  const mockEventEmitter = {
    emit: jest.fn(),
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
        WorkflowExecutionService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: EventEmitter2,
          useValue: mockEventEmitter,
        },
        {
          provide: PaginationService,
          useValue: mockPaginationService,
        },
      ],
    }).compile();

    service = module.get<WorkflowExecutionService>(WorkflowExecutionService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a workflow execution successfully', async () => {
      const mockWorkflow = createMockWorkflow();
      const mockExecution = createMockExecution();
      const mockVersion = createMockVersion();
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        mockWorkflow,
      );
      mockPrismaService.workflowVersion.findFirst.mockResolvedValue(
        mockVersion,
      );
      mockPrismaService.workflowExecution.create.mockResolvedValue(
        mockExecution,
      );

      const result = await service.create(mockWorkflowId, mockCreateDto);

      expect(mockPrismaService.findUniqueWithSoftDelete).toHaveBeenCalledWith(
        'workflow',
        { where: { id: mockWorkflowId } },
      );
      expect(mockPrismaService.workflowVersion.findFirst).toHaveBeenCalledWith({
        where: {
          workflowId: mockWorkflowId,
          versionNumber: mockCreateDto.versionNumber,
        },
      });
      expect(mockPrismaService.workflowExecution.create).toHaveBeenCalled();
      expect(result).toEqual(mockExecution);
    });

    it('should throw NotFoundException if workflow not found', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(null);

      await expect(
        service.create(mockWorkflowId, mockCreateDto),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException if version not found', async () => {
      const mockWorkflow = createMockWorkflow();
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        mockWorkflow,
      );
      mockPrismaService.workflowVersion.findFirst.mockResolvedValue(null);

      await expect(
        service.create(mockWorkflowId, mockCreateDto),
      ).rejects.toThrow(
        new NotFoundException(
          `工作流 ${mockWorkflowId} 不存在版本号 ${mockCreateDto.versionNumber}`,
        ),
      );
    });
  });

  describe('findOne', () => {
    it('should return a workflow execution by id', async () => {
      const mockExecution = createMockExecution();
      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );

      const result = await service.findOne(mockExecutionId);

      expect(
        mockPrismaService.workflowExecution.findUnique,
      ).toHaveBeenCalledWith({
        where: { id: mockExecutionId },
        include: { workflow: true },
      });
      expect(result).toEqual(mockExecution);
    });

    it('should throw NotFoundException if execution not found', async () => {
      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(null);

      await expect(service.findOne(mockExecutionId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('cancel', () => {
    it('should cancel a pending execution', async () => {
      const mockExecution = createMockExecution({
        status: ExecutionStatus.PENDING,
      });
      const cancelledExecution = createMockExecution({
        status: ExecutionStatus.CANCELLED,
        endTime: '20240101120001000',
      });

      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );
      mockPrismaService.workflowExecution.update.mockResolvedValue(
        cancelledExecution,
      );

      const result = await service.cancel(mockExecutionId);

      expect(
        mockPrismaService.workflowExecution.findUnique,
      ).toHaveBeenCalledWith({
        where: { id: mockExecutionId },
        include: { workflow: true },
      });
      expect(mockPrismaService.workflowExecution.update).toHaveBeenCalledWith({
        where: { id: mockExecutionId },
        data: {
          status: 'cancelled',
          endTime: expect.any(String),
        },
      });
      expect(result.status).toBe(ExecutionStatus.CANCELLED);
      expect(result.endTime).toBeDefined();
    });

    it('should cancel a running execution', async () => {
      const mockExecution = createMockExecution({
        status: ExecutionStatus.RUNNING,
        startTime: '20240101120000000',
      });
      const cancelledExecution = createMockExecution({
        status: ExecutionStatus.CANCELLED,
        startTime: '20240101120000000',
        endTime: '20240101120001000',
      });

      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );
      mockPrismaService.workflowExecution.update.mockResolvedValue(
        cancelledExecution,
      );

      const result = await service.cancel(mockExecutionId);

      expect(result.status).toBe(ExecutionStatus.CANCELLED);
      expect(result.endTime).toBeDefined();
    });

    it('should throw error when cancelling a completed execution', async () => {
      const mockExecution = createMockExecution({
        status: ExecutionStatus.COMPLETED,
        startTime: '20240101120000000',
        endTime: '20240101120001000',
      });

      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );

      await expect(service.cancel(mockExecutionId)).rejects.toThrow(
        'Cannot cancel execution with status completed',
      );
    });

    it('should throw error when cancelling a failed execution', async () => {
      const mockExecution = createMockExecution({
        status: ExecutionStatus.FAILED,
        startTime: '20240101120000000',
        endTime: '20240101120001000',
        errorMessage: 'Previous error',
      });

      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );

      await expect(service.cancel(mockExecutionId)).rejects.toThrow(
        'Cannot cancel execution with status failed',
      );
    });

    it('should throw error when cancelling an already cancelled execution', async () => {
      const mockExecution = createMockExecution({
        status: ExecutionStatus.CANCELLED,
        startTime: '20240101120000000',
        endTime: '20240101120001000',
      });

      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );

      await expect(service.cancel(mockExecutionId)).rejects.toThrow(
        'Cannot cancel execution with status cancelled',
      );
    });
  });

  describe('getProgress', () => {
    it('should return execution progress with cancelled status', async () => {
      const mockExecution = createMockExecution({
        status: ExecutionStatus.CANCELLED,
        startTime: '20240101120000000',
        endTime: '20240101120001000',
        completedNodes: 2,
        totalNodes: 5,
      });

      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );

      const result = await service.getProgress(mockExecutionId);

      expect(result.status).toBe(ExecutionStatus.CANCELLED);
      expect(result.percentage).toBe(40);
      expect(result.endTime).toBeDefined();
    });

    it('should return 0 percentage when totalNodes is 0', async () => {
      const mockExecution = createMockExecution({
        status: ExecutionStatus.RUNNING,
        startTime: '20240101120000000',
        completedNodes: 0,
        totalNodes: 0,
      });

      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );

      const result = await service.getProgress(mockExecutionId);

      expect(result.percentage).toBe(0);
    });

    it('should return 100 percentage when all nodes completed', async () => {
      const mockExecution = createMockExecution({
        status: ExecutionStatus.COMPLETED,
        startTime: '20240101120000000',
        endTime: '20240101120001000',
        completedNodes: 10,
        totalNodes: 10,
      });

      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );

      const result = await service.getProgress(mockExecutionId);

      expect(result.percentage).toBe(100);
    });

    it('should return previousNodeId when provided', async () => {
      const mockExecution = createMockExecution({
        status: ExecutionStatus.RUNNING,
        startTime: '20240101120000000',
        currentNodeId: 'node-2',
        previousNodeId: 'node-1',
        completedNodes: 1,
        totalNodes: 3,
      });

      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );

      const result = await service.getProgress(mockExecutionId);

      expect(result.currentNodeId).toBe('node-2');
      expect(result.previousNodeId).toBe('node-1');
      expect(result.percentage).toBe(33);
    });
  });

  describe('findAll', () => {
    it('should return paginated executions', async () => {
      const mockExecution = createMockExecution();
      mockPaginationService.paginate.mockResolvedValue({
        items: [mockExecution],
        total: 1,
        page: 1,
        limit: 10,
      });

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(result.items).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('should filter by workflowId', async () => {
      mockPaginationService.paginate.mockResolvedValue({
        items: [],
        total: 0,
        page: 1,
        limit: 10,
      });

      await service.findAll({
        page: 1,
        limit: 10,
        workflowId: mockWorkflowId,
      });

      expect(mockPaginationService.paginate).toHaveBeenCalledWith(
        mockPrismaService.workflowExecution,
        expect.objectContaining({
          where: { workflowId: mockWorkflowId },
        }),
      );
    });

    it('should filter by status', async () => {
      mockPaginationService.paginate.mockResolvedValue({
        items: [],
        total: 0,
        page: 1,
        limit: 10,
      });

      await service.findAll({
        page: 1,
        limit: 10,
        status: ExecutionStatus.COMPLETED,
      });

      expect(mockPaginationService.paginate).toHaveBeenCalledWith(
        mockPrismaService.workflowExecution,
        expect.objectContaining({
          where: { status: ExecutionStatus.COMPLETED },
        }),
      );
    });

    it('should filter by startTime', async () => {
      mockPaginationService.paginate.mockResolvedValue({
        items: [],
        total: 0,
        page: 1,
        limit: 10,
      });

      await service.findAll({
        page: 1,
        limit: 10,
        startTime: '20240101000000000',
      });

      expect(mockPaginationService.paginate).toHaveBeenCalledWith(
        mockPrismaService.workflowExecution,
        expect.objectContaining({
          where: { startTime: { gte: '20240101000000000' } },
        }),
      );
    });

    it('should filter by endTime', async () => {
      mockPaginationService.paginate.mockResolvedValue({
        items: [],
        total: 0,
        page: 1,
        limit: 10,
      });

      await service.findAll({
        page: 1,
        limit: 10,
        endTime: '20240101235959999',
      });

      expect(mockPaginationService.paginate).toHaveBeenCalledWith(
        mockPrismaService.workflowExecution,
        expect.objectContaining({
          where: { endTime: { lte: '20240101235959999' } },
        }),
      );
    });
  });

  describe('findByWorkflow', () => {
    it('should return executions for a workflow', async () => {
      const mockWorkflow = createMockWorkflow();
      const mockExecution = createMockExecution();

      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        mockWorkflow,
      );
      mockPaginationService.paginate.mockResolvedValue({
        items: [mockExecution],
        total: 1,
        page: 1,
        limit: 10,
      });

      const result = await service.findByWorkflow(mockWorkflowId, {
        page: 1,
        limit: 10,
      });

      expect(result.items).toHaveLength(1);
    });

    it('should throw NotFoundException if workflow not found', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(null);

      await expect(
        service.findByWorkflow(mockWorkflowId, { page: 1, limit: 10 }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should filter by status in findByWorkflow', async () => {
      const mockWorkflow = createMockWorkflow();
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        mockWorkflow,
      );
      mockPaginationService.paginate.mockResolvedValue({
        items: [],
        total: 0,
        page: 1,
        limit: 10,
      });

      await service.findByWorkflow(mockWorkflowId, {
        page: 1,
        limit: 10,
        status: ExecutionStatus.RUNNING,
      });

      expect(mockPaginationService.paginate).toHaveBeenCalledWith(
        mockPrismaService.workflowExecution,
        expect.objectContaining({
          where: {
            workflowId: mockWorkflowId,
            status: ExecutionStatus.RUNNING,
          },
        }),
      );
    });
  });

  describe('updateStatus', () => {
    it('should update execution status', async () => {
      const mockExecution = createMockExecution();
      const updatedExecution = createMockExecution({
        status: ExecutionStatus.COMPLETED,
        resultSummary: '{"result": "success"}',
      });

      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );
      mockPrismaService.workflowExecution.update.mockResolvedValue(
        updatedExecution,
      );

      const result = await service.updateStatus(
        mockExecutionId,
        ExecutionStatus.COMPLETED,
        '{"result": "success"}',
      );

      expect(result.status).toBe(ExecutionStatus.COMPLETED);
      expect(mockPrismaService.workflowExecution.update).toHaveBeenCalledWith({
        where: { id: mockExecutionId },
        data: {
          status: ExecutionStatus.COMPLETED,
          resultSummary: '{"result": "success"}',
        },
      });
    });

    it('should update execution status with error message', async () => {
      const mockExecution = createMockExecution();
      const updatedExecution = createMockExecution({
        status: ExecutionStatus.FAILED,
        errorMessage: 'Something went wrong',
      });

      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );
      mockPrismaService.workflowExecution.update.mockResolvedValue(
        updatedExecution,
      );

      const result = await service.updateStatus(
        mockExecutionId,
        ExecutionStatus.FAILED,
        undefined,
        'Something went wrong',
      );

      expect(result.status).toBe(ExecutionStatus.FAILED);
      expect(mockPrismaService.workflowExecution.update).toHaveBeenCalledWith({
        where: { id: mockExecutionId },
        data: {
          status: ExecutionStatus.FAILED,
          errorMessage: 'Something went wrong',
        },
      });
    });

    it('should throw NotFoundException if execution not found', async () => {
      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(null);

      await expect(
        service.updateStatus(mockExecutionId, ExecutionStatus.COMPLETED),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('start', () => {
    it('should start a pending execution', async () => {
      const mockExecution = createMockExecution({
        status: ExecutionStatus.PENDING,
      });
      const mockVersion = createMockVersion();
      const startedExecution = createMockExecution({
        status: ExecutionStatus.RUNNING,
        startTime: '20240101120000000',
      });

      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );
      mockPrismaService.workflowVersion.findFirst.mockResolvedValue(
        mockVersion,
      );
      mockPrismaService.workflowExecution.update.mockResolvedValue(
        startedExecution,
      );

      const result = await service.start(mockExecutionId);

      expect(result.status).toBe(ExecutionStatus.RUNNING);
      expect(mockEventEmitter.emit).toHaveBeenCalled();
    });

    it('should throw error if execution is not pending', async () => {
      const mockExecution = createMockExecution({
        status: ExecutionStatus.RUNNING,
        startTime: '20240101120000000',
      });

      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );

      await expect(service.start(mockExecutionId)).rejects.toThrow(
        'Cannot start execution with status running',
      );
    });

    it('should throw BadRequestException if version not published', async () => {
      const mockExecution = createMockExecution({
        status: ExecutionStatus.PENDING,
      });
      const mockVersion = createMockVersion({
        status: WorkflowVersionStatus.DRAFT,
      });

      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );
      mockPrismaService.workflowVersion.findFirst.mockResolvedValue(
        mockVersion,
      );

      await expect(service.start(mockExecutionId)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should start without publish check when skipPublishCheck is true', async () => {
      const mockExecution = createMockExecution({
        status: ExecutionStatus.PENDING,
        skipPublishCheck: true,
      });
      const startedExecution = createMockExecution({
        status: ExecutionStatus.RUNNING,
        startTime: '20240101120000000',
        skipPublishCheck: true,
      });

      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );
      mockPrismaService.workflowExecution.update.mockResolvedValue(
        startedExecution,
      );

      const result = await service.start(mockExecutionId);

      expect(result.status).toBe(ExecutionStatus.RUNNING);
      expect(
        mockPrismaService.workflowVersion.findFirst,
      ).not.toHaveBeenCalled();
    });
  });

  describe('complete', () => {
    it('should complete a running execution', async () => {
      const mockExecution = createMockExecution({
        status: ExecutionStatus.RUNNING,
        startTime: '20240101120000000',
      });
      const completedExecution = createMockExecution({
        status: ExecutionStatus.COMPLETED,
        startTime: '20240101120000000',
        endTime: '20240101120001000',
        resultSummary: '{"result": "success"}',
      });

      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );
      mockPrismaService.workflowExecution.update.mockResolvedValue(
        completedExecution,
      );

      const result = await service.complete(
        mockExecutionId,
        '{"result": "success"}',
      );

      expect(result.status).toBe(ExecutionStatus.COMPLETED);
    });

    it('should throw error if execution is not running', async () => {
      const mockExecution = createMockExecution({
        status: ExecutionStatus.PENDING,
      });

      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );

      await expect(
        service.complete(mockExecutionId, '{"result": "success"}'),
      ).rejects.toThrow('Cannot complete execution with status pending');
    });
  });

  describe('fail', () => {
    it('should fail a running execution', async () => {
      const mockExecution = createMockExecution({
        status: ExecutionStatus.RUNNING,
        startTime: '20240101120000000',
      });
      const failedExecution = createMockExecution({
        status: ExecutionStatus.FAILED,
        startTime: '20240101120000000',
        endTime: '20240101120001000',
        errorMessage: 'Execution failed',
      });

      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );
      mockPrismaService.workflowExecution.update.mockResolvedValue(
        failedExecution,
      );

      const result = await service.fail(mockExecutionId, 'Execution failed');

      expect(result.status).toBe(ExecutionStatus.FAILED);
    });

    it('should fail a pending execution', async () => {
      const mockExecution = createMockExecution({
        status: ExecutionStatus.PENDING,
      });
      const failedExecution = createMockExecution({
        status: ExecutionStatus.FAILED,
        endTime: '20240101120001000',
        errorMessage: 'Execution failed',
      });

      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );
      mockPrismaService.workflowExecution.update.mockResolvedValue(
        failedExecution,
      );

      const result = await service.fail(mockExecutionId, 'Execution failed');

      expect(result.status).toBe(ExecutionStatus.FAILED);
    });

    it('should throw error if execution is completed', async () => {
      const mockExecution = createMockExecution({
        status: ExecutionStatus.COMPLETED,
        startTime: '20240101120000000',
        endTime: '20240101120001000',
      });

      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );

      await expect(
        service.fail(mockExecutionId, 'Execution failed'),
      ).rejects.toThrow('Cannot fail execution with status completed');
    });
  });

  describe('getLogs', () => {
    it('should return execution logs', async () => {
      const mockExecution = createMockExecution();
      const mockLogs = [
        {
          id: 'log-1',
          executionId: mockExecutionId,
          nodeId: 'node-1',
          nodeType: 'start-node',
          logLevel: 'INFO',
          message: 'Node started',
          logTime: '20240101120000000',
          metadata: { nodeText: 'Start' },
        },
      ];

      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );
      mockPaginationService.paginate.mockResolvedValue({
        items: mockLogs,
        total: 1,
        page: 1,
        limit: 10,
      });

      const result = await service.getLogs(mockExecutionId, {
        page: 1,
        limit: 10,
      });

      expect(result.items).toHaveLength(1);
    });

    it('should filter logs by nodeType', async () => {
      const mockExecution = createMockExecution();

      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );
      mockPaginationService.paginate.mockResolvedValue({
        items: [],
        total: 0,
        page: 1,
        limit: 10,
      });

      await service.getLogs(mockExecutionId, {
        page: 1,
        limit: 10,
        nodeType: 'http-node',
      });

      expect(mockPaginationService.paginate).toHaveBeenCalledWith(
        mockPrismaService.workflowExecutionLog,
        expect.objectContaining({
          where: expect.objectContaining({
            nodeType: 'http-node',
          }),
        }),
      );
    });

    it('should filter logs by status', async () => {
      const mockExecution = createMockExecution();

      mockPrismaService.workflowExecution.findUnique.mockResolvedValue(
        mockExecution,
      );
      mockPaginationService.paginate.mockResolvedValue({
        items: [],
        total: 0,
        page: 1,
        limit: 10,
      });

      await service.getLogs(mockExecutionId, {
        page: 1,
        limit: 10,
        status: 'error' as any,
      });

      expect(mockPaginationService.paginate).toHaveBeenCalledWith(
        mockPrismaService.workflowExecutionLog,
        expect.objectContaining({
          where: expect.objectContaining({
            logLevel: 'ERROR',
          }),
        }),
      );
    });
  });
});
