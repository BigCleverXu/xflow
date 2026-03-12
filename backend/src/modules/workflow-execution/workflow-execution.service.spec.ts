import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { WorkflowExecutionService } from './workflow-execution.service';
import {
  WorkflowExecution,
  ExecutionStatus,
} from './entities/workflow-execution.entity';
import { Workflow } from '../workflow/entities/workflow.entity';
import { WorkflowExecutionLog } from '../workflow-execution-log/entities/workflow-execution-log.entity';
import {
  WorkflowVersion,
  WorkflowVersionStatus,
} from '../workflow-version/entities/workflow-version.entity';
import { CreateWorkflowExecutionDto } from './dto/create-workflow-execution.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { PaginationService } from '../../common/services/pagination.service';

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
  });
});
