import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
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

  const mockExecutionRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockWorkflowRepository = {
    findOne: jest.fn(),
  };

  const mockLogRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
  };

  const mockVersionRepository = {
    findOne: jest.fn(),
  };

  const mockEventEmitter = {
    emit: jest.fn(),
  };

  const mockQueryBuilder = {
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    addOrderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WorkflowExecutionService,
        {
          provide: getRepositoryToken(WorkflowExecution),
          useValue: mockExecutionRepository,
        },
        {
          provide: getRepositoryToken(Workflow),
          useValue: mockWorkflowRepository,
        },
        {
          provide: getRepositoryToken(WorkflowExecutionLog),
          useValue: mockLogRepository,
        },
        {
          provide: getRepositoryToken(WorkflowVersion),
          useValue: mockVersionRepository,
        },
        {
          provide: EventEmitter2,
          useValue: mockEventEmitter,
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
      mockWorkflowRepository.findOne.mockResolvedValue(mockWorkflow);
      mockVersionRepository.findOne.mockResolvedValue(mockVersion);
      mockExecutionRepository.create.mockReturnValue(mockExecution);
      mockExecutionRepository.save.mockResolvedValue(mockExecution);

      const result = await service.create(mockWorkflowId, mockCreateDto);

      expect(mockWorkflowRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockWorkflowId },
      });
      expect(mockVersionRepository.findOne).toHaveBeenCalledWith({
        where: { versionNumber: mockCreateDto.versionNumber },
      });
      expect(mockExecutionRepository.create).toHaveBeenCalled();
      expect(mockExecutionRepository.save).toHaveBeenCalled();
      expect(result).toEqual(mockExecution);
    });

    it('should throw NotFoundException if workflow not found', async () => {
      mockWorkflowRepository.findOne.mockResolvedValue(null);

      await expect(
        service.create(mockWorkflowId, mockCreateDto),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException if version not found', async () => {
      const mockWorkflow = createMockWorkflow();
      mockWorkflowRepository.findOne.mockResolvedValue(mockWorkflow);
      mockVersionRepository.findOne.mockResolvedValue(null);

      await expect(
        service.create(mockWorkflowId, mockCreateDto),
      ).rejects.toThrow(
        new NotFoundException(
          `工作流 ${mockWorkflowId} 不存在版本号 ${mockCreateDto.versionNumber}`,
        ),
      );
    });

    it('should throw BadRequestException if version does not belong to workflow', async () => {
      const mockWorkflow = createMockWorkflow();
      const mockVersion = createMockVersion({
        workflowId: 'different-workflow-id',
      });
      mockWorkflowRepository.findOne.mockResolvedValue(mockWorkflow);
      mockVersionRepository.findOne.mockResolvedValue(mockVersion);

      await expect(
        service.create(mockWorkflowId, mockCreateDto),
      ).rejects.toThrow(
        new BadRequestException(
          `版本 ${mockCreateDto.versionNumber} 不属于工作流 ${mockWorkflowId}`,
        ),
      );
    });

    it('should save skipPublishCheck as true when provided', async () => {
      const mockWorkflow = createMockWorkflow();
      const mockExecution = createMockExecution({ skipPublishCheck: true });
      const mockVersion = createMockVersion();
      const createDtoWithSkip = { ...mockCreateDto, skipPublishCheck: true };
      mockWorkflowRepository.findOne.mockResolvedValue(mockWorkflow);
      mockVersionRepository.findOne.mockResolvedValue(mockVersion);
      mockExecutionRepository.create.mockReturnValue(mockExecution);
      mockExecutionRepository.save.mockResolvedValue(mockExecution);

      const result = await service.create(mockWorkflowId, createDtoWithSkip);

      expect(mockExecutionRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          skipPublishCheck: true,
        }),
      );
      expect(result.skipPublishCheck).toBe(true);
    });
  });

  describe('findAll', () => {
    it('should return paginated execution list', async () => {
      const mockExecution = createMockExecution();
      const mockResult = [[mockExecution], 1];
      mockExecutionRepository.createQueryBuilder.mockReturnValue(
        mockQueryBuilder,
      );
      mockQueryBuilder.getManyAndCount.mockResolvedValue(mockResult);

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(result.data).toEqual([mockExecution]);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });

    it('should filter by workflowId', async () => {
      const mockExecution = createMockExecution();
      const mockResult = [[mockExecution], 1];
      mockExecutionRepository.createQueryBuilder.mockReturnValue(
        mockQueryBuilder,
      );
      mockQueryBuilder.getManyAndCount.mockResolvedValue(mockResult);

      await service.findAll({ page: 1, limit: 10, workflowId: mockWorkflowId });

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'execution.workflowId = :workflowId',
        { workflowId: mockWorkflowId },
      );
    });

    it('should filter by status', async () => {
      const mockExecution = createMockExecution();
      const mockResult = [[mockExecution], 1];
      mockExecutionRepository.createQueryBuilder.mockReturnValue(
        mockQueryBuilder,
      );
      mockQueryBuilder.getManyAndCount.mockResolvedValue(mockResult);

      await service.findAll({
        page: 1,
        limit: 10,
        status: ExecutionStatus.PENDING,
      });

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'execution.status = :status',
        { status: ExecutionStatus.PENDING },
      );
    });
  });

  describe('findOne', () => {
    it('should return a workflow execution by id', async () => {
      const mockExecution = createMockExecution();
      mockExecutionRepository.findOne.mockResolvedValue(mockExecution);

      const result = await service.findOne(mockExecutionId);

      expect(mockExecutionRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockExecutionId },
        relations: ['workflow'],
      });
      expect(result).toEqual(mockExecution);
    });

    it('should throw NotFoundException if execution not found', async () => {
      mockExecutionRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(mockExecutionId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findByWorkflow', () => {
    it('should return execution history for a workflow', async () => {
      const mockWorkflow = createMockWorkflow();
      const mockExecution = createMockExecution();
      const mockResult = [[mockExecution], 1];
      mockWorkflowRepository.findOne.mockResolvedValue(mockWorkflow);
      mockExecutionRepository.createQueryBuilder.mockReturnValue(
        mockQueryBuilder,
      );
      mockQueryBuilder.getManyAndCount.mockResolvedValue(mockResult);

      const result = await service.findByWorkflow(mockWorkflowId, {
        page: 1,
        limit: 10,
      });

      expect(result.data).toEqual([mockExecution]);
      expect(result.total).toBe(1);
    });

    it('should throw NotFoundException if workflow not found', async () => {
      mockWorkflowRepository.findOne.mockResolvedValue(null);

      await expect(
        service.findByWorkflow(mockWorkflowId, { page: 1, limit: 10 }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateStatus', () => {
    it('should update execution status', async () => {
      const mockExecution = createMockExecution();
      mockExecutionRepository.findOne.mockResolvedValue(mockExecution);
      mockExecutionRepository.save.mockResolvedValue({
        ...mockExecution,
        status: ExecutionStatus.RUNNING,
      });

      const result = await service.updateStatus(
        mockExecutionId,
        ExecutionStatus.RUNNING,
      );

      expect(result.status).toBe(ExecutionStatus.RUNNING);
    });

    it('should update status with resultSummary and errorMessage', async () => {
      const mockExecution = createMockExecution();
      mockExecutionRepository.findOne.mockResolvedValue(mockExecution);
      mockExecutionRepository.save.mockResolvedValue({
        ...mockExecution,
        status: ExecutionStatus.COMPLETED,
        resultSummary: 'Test result',
        errorMessage: undefined as unknown as string,
      });

      const result = await service.updateStatus(
        mockExecutionId,
        ExecutionStatus.COMPLETED,
        'Test result',
        undefined,
      );

      expect(result.status).toBe(ExecutionStatus.COMPLETED);
      expect(result.resultSummary).toBe('Test result');
    });
  });

  describe('start', () => {
    it('should start a pending execution with published version', async () => {
      const mockExecution = createMockExecution();
      const mockVersion = createMockVersion();
      mockExecutionRepository.findOne.mockResolvedValue(mockExecution);
      mockVersionRepository.findOne.mockResolvedValue(mockVersion);
      mockExecutionRepository.save.mockResolvedValue({
        ...mockExecution,
        status: ExecutionStatus.RUNNING,
        startTime: expect.any(String),
      });

      const result = await service.start(mockExecutionId);

      expect(result.status).toBe(ExecutionStatus.RUNNING);
      expect(result.startTime).toBeDefined();
      expect(mockVersionRepository.findOne).toHaveBeenCalledWith({
        where: {
          workflowId: mockExecution.workflowId,
          versionNumber: mockExecution.versionNumber,
        },
      });
      expect(mockEventEmitter.emit).toHaveBeenCalled();
    });

    it('should throw error if execution is not pending', async () => {
      const mockExecution = createMockExecution();
      mockExecution.status = ExecutionStatus.RUNNING;
      mockExecutionRepository.findOne.mockResolvedValue(mockExecution);

      await expect(service.start(mockExecutionId)).rejects.toThrow(
        'Cannot start execution with status running',
      );
    });

    it('should throw BadRequestException if version is not published', async () => {
      const mockExecution = createMockExecution();
      const mockVersion = createMockVersion({
        status: WorkflowVersionStatus.DRAFT,
      });
      mockExecutionRepository.findOne.mockResolvedValue(mockExecution);
      mockVersionRepository.findOne.mockResolvedValue(mockVersion);

      await expect(service.start(mockExecutionId)).rejects.toThrow(
        new BadRequestException(
          `版本 ${mockExecution.versionNumber} 未发布，无法执行`,
        ),
      );
    });

    it('should throw BadRequestException if version not found', async () => {
      const mockExecution = createMockExecution();
      mockExecutionRepository.findOne.mockResolvedValue(mockExecution);
      mockVersionRepository.findOne.mockResolvedValue(null);

      await expect(service.start(mockExecutionId)).rejects.toThrow(
        new BadRequestException(
          `版本 ${mockExecution.versionNumber} 未发布，无法执行`,
        ),
      );
    });

    it('should skip publish check when skipPublishCheck is true even if version is not published', async () => {
      const mockExecution = createMockExecution({ skipPublishCheck: true });
      const mockVersion = createMockVersion({
        status: WorkflowVersionStatus.DRAFT,
      });
      mockExecutionRepository.findOne.mockResolvedValue(mockExecution);
      mockVersionRepository.findOne.mockResolvedValue(mockVersion);
      mockExecutionRepository.save.mockResolvedValue({
        ...mockExecution,
        status: ExecutionStatus.RUNNING,
        startTime: expect.any(String),
      });

      const result = await service.start(mockExecutionId);

      expect(result.status).toBe(ExecutionStatus.RUNNING);
      expect(result.startTime).toBeDefined();
      expect(mockVersionRepository.findOne).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException when skipPublishCheck is false and version is not published', async () => {
      const mockExecution = createMockExecution({ skipPublishCheck: false });
      const mockVersion = createMockVersion({
        status: WorkflowVersionStatus.DRAFT,
      });
      mockExecutionRepository.findOne.mockResolvedValue(mockExecution);
      mockVersionRepository.findOne.mockResolvedValue(mockVersion);

      await expect(service.start(mockExecutionId)).rejects.toThrow(
        new BadRequestException(
          `版本 ${mockExecution.versionNumber} 未发布，无法执行`,
        ),
      );
    });

    it('should start execution when skipPublishCheck is true and version is published', async () => {
      const mockExecution = createMockExecution({ skipPublishCheck: true });
      const mockVersion = createMockVersion({
        status: WorkflowVersionStatus.PUBLISHED,
      });
      mockExecutionRepository.findOne.mockResolvedValue(mockExecution);
      mockVersionRepository.findOne.mockResolvedValue(mockVersion);
      mockExecutionRepository.save.mockResolvedValue({
        ...mockExecution,
        status: ExecutionStatus.RUNNING,
        startTime: expect.any(String),
      });

      const result = await service.start(mockExecutionId);

      expect(result.status).toBe(ExecutionStatus.RUNNING);
      expect(result.startTime).toBeDefined();
      expect(mockVersionRepository.findOne).not.toHaveBeenCalled();
    });
  });

  describe('complete', () => {
    it('should complete a running execution', async () => {
      const mockExecution = createMockExecution();
      mockExecution.status = ExecutionStatus.RUNNING;
      mockExecutionRepository.findOne.mockResolvedValue(mockExecution);
      mockExecutionRepository.save.mockResolvedValue({
        ...mockExecution,
        status: ExecutionStatus.COMPLETED,
        endTime: expect.any(String),
        resultSummary: 'Completed successfully',
      });

      const result = await service.complete(
        mockExecutionId,
        'Completed successfully',
      );

      expect(result.status).toBe(ExecutionStatus.COMPLETED);
      expect(result.endTime).toBeDefined();
      expect(result.resultSummary).toBe('Completed successfully');
    });

    it('should throw error if execution is not running', async () => {
      const mockExecution = createMockExecution();
      mockExecutionRepository.findOne.mockResolvedValue(mockExecution);

      await expect(service.complete(mockExecutionId, 'result')).rejects.toThrow(
        'Cannot complete execution with status pending',
      );
    });
  });

  describe('fail', () => {
    it('should fail a running execution', async () => {
      const mockExecution = createMockExecution();
      mockExecution.status = ExecutionStatus.RUNNING;
      mockExecutionRepository.findOne.mockResolvedValue(mockExecution);
      mockExecutionRepository.save.mockResolvedValue({
        ...mockExecution,
        status: ExecutionStatus.FAILED,
        endTime: expect.any(String),
        errorMessage: 'Something went wrong',
      });

      const result = await service.fail(
        mockExecutionId,
        'Something went wrong',
      );

      expect(result.status).toBe(ExecutionStatus.FAILED);
      expect(result.endTime).toBeDefined();
      expect(result.errorMessage).toBe('Something went wrong');
    });

    it('should fail a pending execution', async () => {
      const mockExecution = createMockExecution();
      mockExecutionRepository.findOne.mockResolvedValue(mockExecution);
      mockExecutionRepository.save.mockResolvedValue({
        ...mockExecution,
        status: ExecutionStatus.FAILED,
        endTime: expect.any(String),
        errorMessage: 'Failed before start',
      });

      const result = await service.fail(mockExecutionId, 'Failed before start');

      expect(result.status).toBe(ExecutionStatus.FAILED);
    });

    it('should throw error if execution is completed', async () => {
      const mockExecution = createMockExecution();
      mockExecution.status = ExecutionStatus.COMPLETED;
      mockExecutionRepository.findOne.mockResolvedValue(mockExecution);

      await expect(service.fail(mockExecutionId, 'error')).rejects.toThrow(
        'Cannot fail execution with status completed',
      );
    });
  });

  describe('cancel', () => {
    it('should cancel a pending execution', async () => {
      const mockExecution = createMockExecution();
      mockExecutionRepository.findOne.mockResolvedValue(mockExecution);
      mockExecutionRepository.save.mockResolvedValue({
        ...mockExecution,
        status: ExecutionStatus.CANCELLED,
        endTime: expect.any(String),
      });

      const result = await service.cancel(mockExecutionId);

      expect(result.status).toBe(ExecutionStatus.CANCELLED);
      expect(result.endTime).toBeDefined();
    });

    it('should cancel a running execution', async () => {
      const mockExecution = createMockExecution();
      mockExecution.status = ExecutionStatus.RUNNING;
      mockExecutionRepository.findOne.mockResolvedValue(mockExecution);
      mockExecutionRepository.save.mockResolvedValue({
        ...mockExecution,
        status: ExecutionStatus.CANCELLED,
        endTime: expect.any(String),
      });

      const result = await service.cancel(mockExecutionId);

      expect(result.status).toBe(ExecutionStatus.CANCELLED);
    });

    it('should throw error if execution is completed', async () => {
      const mockExecution = createMockExecution();
      mockExecution.status = ExecutionStatus.COMPLETED;
      mockExecutionRepository.findOne.mockResolvedValue(mockExecution);

      await expect(service.cancel(mockExecutionId)).rejects.toThrow(
        'Cannot cancel execution with status completed',
      );
    });

    it('should throw error if execution is failed', async () => {
      const mockExecution = createMockExecution();
      mockExecution.status = ExecutionStatus.FAILED;
      mockExecutionRepository.findOne.mockResolvedValue(mockExecution);

      await expect(service.cancel(mockExecutionId)).rejects.toThrow(
        'Cannot cancel execution with status failed',
      );
    });
  });
});
