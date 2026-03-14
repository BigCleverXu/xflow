import { Test, TestingModule } from '@nestjs/testing';
import { WorkflowExecutionController } from '@/modules/workflow-execution/workflow-execution.controller';
import {
  WorkflowExecutionService,
  QueryWorkflowExecutionDto,
} from '@/modules/workflow-execution/workflow-execution.service';
import { CreateWorkflowExecutionDto } from '@/modules/workflow-execution/dto/create-workflow-execution.dto';
import {
  QueryExecutionLogsDto,
  NodeExecutionStatus,
} from '@/modules/workflow-execution/dto/query-execution-logs.dto';
import { ExecutionStatus } from '@/modules/workflow-execution/entities/workflow-execution.entity';

describe('WorkflowExecutionController', () => {
  let controller: WorkflowExecutionController;
  let service: WorkflowExecutionService;

  const mockWorkflowId = 'workflow-uuid-1234';
  const mockExecutionId = 'execution-uuid-1234';

  const createMockExecution = () => ({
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
    createdAt: '20240101120000000',
  });

  const createMockProgress = () => ({
    executionId: mockExecutionId,
    status: ExecutionStatus.RUNNING,
    currentNodeId: 'node-1',
    currentNodeText: 'HTTP Request',
    completedNodes: 2,
    totalNodes: 5,
    percentage: 40,
    startTime: new Date(),
    endTime: undefined as unknown as Date,
    errorMessage: undefined as unknown as string,
  });

  const createMockLog = () => ({
    id: 'log-uuid-1234',
    executionId: mockExecutionId,
    nodeId: 'node-1',
    nodeType: 'http-node',
    nodeText: 'HTTP Request',
    status: NodeExecutionStatus.COMPLETED,
    startTime: new Date(),
    endTime: new Date(),
    inputData: { url: 'https://api.example.com' },
    outputData: { status: 200 },
    errorMessage: undefined as unknown as string,
    duration: 150,
  });

  const mockService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    getProgress: jest.fn(),
    getLogs: jest.fn(),
    findByWorkflow: jest.fn(),
    updateStatus: jest.fn(),
    start: jest.fn(),
    complete: jest.fn(),
    fail: jest.fn(),
    cancel: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WorkflowExecutionController],
      providers: [
        {
          provide: WorkflowExecutionService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<WorkflowExecutionController>(
      WorkflowExecutionController,
    );
    service = module.get<WorkflowExecutionService>(WorkflowExecutionService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a workflow execution successfully', async () => {
      const createDto: CreateWorkflowExecutionDto = {
        workflowId: mockWorkflowId,
        versionNumber: 1,
        executorId: 'user-123',
        executorName: 'Test User',
      };
      const mockExecution = createMockExecution();
      mockService.create.mockResolvedValue(mockExecution);

      const result = await controller.create(createDto);

      expect(service.create).toHaveBeenCalledWith(mockWorkflowId, createDto);
      expect(result).toEqual(mockExecution);
    });

    it('should pass createDto to service correctly', async () => {
      const createDto: CreateWorkflowExecutionDto = {
        workflowId: mockWorkflowId,
        versionNumber: 2,
        executorId: 'user-456',
        executorName: 'Another User',
      };
      const mockExecution = { ...createMockExecution(), versionNumber: 2 };
      mockService.create.mockResolvedValue(mockExecution);

      const result = await controller.create(createDto);

      expect(service.create).toHaveBeenCalledWith(mockWorkflowId, createDto);
      expect(result.versionNumber).toBe(2);
    });
  });

  describe('findAll', () => {
    it('should return paginated execution list', async () => {
      const mockExecution = createMockExecution();
      const mockResult = {
        items: [mockExecution],
        total: 1,
        page: 1,
        limit: 10,
      };
      mockService.findAll.mockResolvedValue(mockResult);

      const query: QueryWorkflowExecutionDto = { page: 1, limit: 10 };
      const result = await controller.findAll(query);

      expect(service.findAll).toHaveBeenCalledWith(query);
      expect(result.items).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('should filter by workflowId', async () => {
      const mockExecution = createMockExecution();
      const mockResult = {
        items: [mockExecution],
        total: 1,
        page: 1,
        limit: 10,
      };
      mockService.findAll.mockResolvedValue(mockResult);

      const query: QueryWorkflowExecutionDto = {
        page: 1,
        limit: 10,
        workflowId: mockWorkflowId,
      };
      await controller.findAll(query);

      expect(service.findAll).toHaveBeenCalledWith(
        expect.objectContaining({ workflowId: mockWorkflowId }),
      );
    });

    it('should filter by status', async () => {
      const mockExecution = createMockExecution();
      const mockResult = {
        items: [mockExecution],
        total: 1,
        page: 1,
        limit: 10,
      };
      mockService.findAll.mockResolvedValue(mockResult);

      const query: QueryWorkflowExecutionDto = {
        page: 1,
        limit: 10,
        status: ExecutionStatus.RUNNING,
      };
      await controller.findAll(query);

      expect(service.findAll).toHaveBeenCalledWith(
        expect.objectContaining({ status: ExecutionStatus.RUNNING }),
      );
    });

    it('should use default pagination values', async () => {
      const mockResult = {
        items: [],
        total: 0,
        page: 1,
        limit: 10,
      };
      mockService.findAll.mockResolvedValue(mockResult);

      const query: QueryWorkflowExecutionDto = {};
      const result = await controller.findAll(query);

      expect(service.findAll).toHaveBeenCalledWith(query);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });
  });

  describe('findOne', () => {
    it('should return a workflow execution by id', async () => {
      const mockExecution = createMockExecution();
      mockService.findOne.mockResolvedValue(mockExecution);

      const result = await controller.findOne(mockExecutionId);

      expect(service.findOne).toHaveBeenCalledWith(mockExecutionId);
      expect(result).toEqual(mockExecution);
    });

    it('should throw NotFoundException if execution not found', async () => {
      const error = new Error('WorkflowExecution not found');
      mockService.findOne.mockRejectedValue(error);

      await expect(controller.findOne('non-existent-id')).rejects.toThrow();
    });
  });

  describe('getProgress', () => {
    it('should return execution progress', async () => {
      const mockProgress = createMockProgress();
      mockService.getProgress.mockResolvedValue(mockProgress);

      const result = await controller.getProgress(mockExecutionId);

      expect(service.getProgress).toHaveBeenCalledWith(mockExecutionId);
      expect(result.executionId).toBe(mockExecutionId);
      expect(result.percentage).toBe(40);
    });

    it('should return progress with completed status', async () => {
      const mockProgress = {
        ...createMockProgress(),
        status: ExecutionStatus.COMPLETED,
        completedNodes: 5,
        totalNodes: 5,
        percentage: 100,
        endTime: new Date(),
      };
      mockService.getProgress.mockResolvedValue(mockProgress);

      const result = await controller.getProgress(mockExecutionId);

      expect(result.status).toBe(ExecutionStatus.COMPLETED);
      expect(result.percentage).toBe(100);
    });

    it('should return progress with error message for failed execution', async () => {
      const mockProgress = {
        ...createMockProgress(),
        status: ExecutionStatus.FAILED,
        errorMessage: 'Connection timeout',
      };
      mockService.getProgress.mockResolvedValue(mockProgress);

      const result = await controller.getProgress(mockExecutionId);

      expect(result.status).toBe(ExecutionStatus.FAILED);
      expect(result.errorMessage).toBe('Connection timeout');
    });
  });

  describe('getLogs', () => {
    it('should return execution logs', async () => {
      const mockLog = createMockLog();
      const mockResult = {
        items: [mockLog],
        total: 1,
        page: 1,
        limit: 10,
      };
      mockService.getLogs.mockResolvedValue(mockResult);

      const query: QueryExecutionLogsDto = { page: 1, limit: 10 };
      const result = await controller.getLogs(mockExecutionId, query);

      expect(service.getLogs).toHaveBeenCalledWith(mockExecutionId, query);
      expect(result.items).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('should filter logs by status', async () => {
      const mockLog = createMockLog();
      const mockResult = {
        items: [mockLog],
        total: 1,
        page: 1,
        limit: 10,
      };
      mockService.getLogs.mockResolvedValue(mockResult);

      const query: QueryExecutionLogsDto = {
        page: 1,
        limit: 10,
        status: NodeExecutionStatus.ERROR,
      };
      await controller.getLogs(mockExecutionId, query);

      expect(service.getLogs).toHaveBeenCalledWith(
        mockExecutionId,
        expect.objectContaining({ status: NodeExecutionStatus.ERROR }),
      );
    });

    it('should filter logs by nodeType', async () => {
      const mockLog = createMockLog();
      const mockResult = {
        items: [mockLog],
        total: 1,
        page: 1,
        limit: 10,
      };
      mockService.getLogs.mockResolvedValue(mockResult);

      const query: QueryExecutionLogsDto = {
        page: 1,
        limit: 10,
        nodeType: 'http-node',
      };
      await controller.getLogs(mockExecutionId, query);

      expect(service.getLogs).toHaveBeenCalledWith(
        mockExecutionId,
        expect.objectContaining({ nodeType: 'http-node' }),
      );
    });

    it('should use default pagination values for logs', async () => {
      const mockResult = {
        items: [],
        total: 0,
        page: 1,
        limit: 10,
      };
      mockService.getLogs.mockResolvedValue(mockResult);

      const query: QueryExecutionLogsDto = {};
      const result = await controller.getLogs(mockExecutionId, query);

      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });
  });

  describe('findByWorkflow', () => {
    it('should return execution history for a workflow', async () => {
      const mockExecution = createMockExecution();
      const mockResult = {
        items: [mockExecution],
        total: 1,
        page: 1,
        limit: 10,
      };
      mockService.findByWorkflow.mockResolvedValue(mockResult);

      const query: QueryWorkflowExecutionDto = { page: 1, limit: 10 };
      const result = await controller.findByWorkflow(mockWorkflowId, query);

      expect(service.findByWorkflow).toHaveBeenCalledWith(
        mockWorkflowId,
        query,
      );
      expect(result.items).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('should filter workflow history by status', async () => {
      const mockExecution = createMockExecution();
      const mockResult = {
        items: [mockExecution],
        total: 1,
        page: 1,
        limit: 10,
      };
      mockService.findByWorkflow.mockResolvedValue(mockResult);

      const query: QueryWorkflowExecutionDto = {
        page: 1,
        limit: 10,
        status: ExecutionStatus.COMPLETED,
      };
      await controller.findByWorkflow(mockWorkflowId, query);

      expect(service.findByWorkflow).toHaveBeenCalledWith(
        mockWorkflowId,
        expect.objectContaining({ status: ExecutionStatus.COMPLETED }),
      );
    });

    it('should throw NotFoundException if workflow not found', async () => {
      const error = new Error('Workflow not found');
      mockService.findByWorkflow.mockRejectedValue(error);

      await expect(
        controller.findByWorkflow('non-existent-id', { page: 1, limit: 10 }),
      ).rejects.toThrow();
    });
  });

  describe('updateStatus', () => {
    it('should update execution status', async () => {
      const mockExecution = {
        ...createMockExecution(),
        status: ExecutionStatus.RUNNING,
      };
      mockService.updateStatus.mockResolvedValue(mockExecution);

      const body = { status: ExecutionStatus.RUNNING };
      const result = await controller.updateStatus(mockExecutionId, body);

      expect(service.updateStatus).toHaveBeenCalledWith(
        mockExecutionId,
        ExecutionStatus.RUNNING,
        undefined,
        undefined,
      );
      expect(result.status).toBe(ExecutionStatus.RUNNING);
    });

    it('should update status with resultSummary', async () => {
      const mockExecution = {
        ...createMockExecution(),
        status: ExecutionStatus.COMPLETED,
        resultSummary: 'All tasks completed successfully',
      };
      mockService.updateStatus.mockResolvedValue(mockExecution);

      const body = {
        status: ExecutionStatus.COMPLETED,
        resultSummary: 'All tasks completed successfully',
      };
      const result = await controller.updateStatus(mockExecutionId, body);

      expect(service.updateStatus).toHaveBeenCalledWith(
        mockExecutionId,
        ExecutionStatus.COMPLETED,
        'All tasks completed successfully',
        undefined,
      );
      expect(result.resultSummary).toBe('All tasks completed successfully');
    });

    it('should update status with errorMessage', async () => {
      const mockExecution = {
        ...createMockExecution(),
        status: ExecutionStatus.FAILED,
        errorMessage: 'Database connection failed',
      };
      mockService.updateStatus.mockResolvedValue(mockExecution);

      const body = {
        status: ExecutionStatus.FAILED,
        errorMessage: 'Database connection failed',
      };
      const result = await controller.updateStatus(mockExecutionId, body);

      expect(service.updateStatus).toHaveBeenCalledWith(
        mockExecutionId,
        ExecutionStatus.FAILED,
        undefined,
        'Database connection failed',
      );
      expect(result.errorMessage).toBe('Database connection failed');
    });

    it('should update status with both resultSummary and errorMessage', async () => {
      const mockExecution = {
        ...createMockExecution(),
        status: ExecutionStatus.COMPLETED,
        resultSummary: 'Partial success',
        errorMessage: undefined,
      };
      mockService.updateStatus.mockResolvedValue(mockExecution);

      const body = {
        status: ExecutionStatus.COMPLETED,
        resultSummary: 'Partial success',
        errorMessage: undefined,
      };
      await controller.updateStatus(mockExecutionId, body);

      expect(service.updateStatus).toHaveBeenCalledWith(
        mockExecutionId,
        ExecutionStatus.COMPLETED,
        'Partial success',
        undefined,
      );
    });
  });

  describe('start', () => {
    it('should start a pending execution', async () => {
      const mockExecution = {
        ...createMockExecution(),
        status: ExecutionStatus.RUNNING,
        startTime: '20240101120000000',
      };
      mockService.start.mockResolvedValue(mockExecution);

      const result = await controller.start(mockExecutionId);

      expect(service.start).toHaveBeenCalledWith(mockExecutionId);
      expect(result.status).toBe(ExecutionStatus.RUNNING);
      expect(result.startTime).toBeDefined();
    });

    it('should throw error if execution is not pending', async () => {
      const error = new Error('Cannot start execution with status running');
      mockService.start.mockRejectedValue(error);

      await expect(controller.start(mockExecutionId)).rejects.toThrow(
        'Cannot start execution with status running',
      );
    });
  });

  describe('complete', () => {
    it('should complete a running execution', async () => {
      const mockExecution = {
        ...createMockExecution(),
        status: ExecutionStatus.COMPLETED,
        endTime: new Date(),
        resultSummary: 'Completed successfully',
      };
      mockService.complete.mockResolvedValue(mockExecution);

      const body = { resultSummary: 'Completed successfully' };
      const result = await controller.complete(mockExecutionId, body);

      expect(service.complete).toHaveBeenCalledWith(
        mockExecutionId,
        'Completed successfully',
      );
      expect(result.status).toBe(ExecutionStatus.COMPLETED);
      expect(result.endTime).toBeDefined();
      expect(result.resultSummary).toBe('Completed successfully');
    });

    it('should throw error if execution is not running', async () => {
      const error = new Error('Cannot complete execution with status pending');
      mockService.complete.mockRejectedValue(error);

      await expect(
        controller.complete(mockExecutionId, { resultSummary: 'result' }),
      ).rejects.toThrow('Cannot complete execution with status pending');
    });
  });

  describe('fail', () => {
    it('should fail a running execution', async () => {
      const mockExecution = {
        ...createMockExecution(),
        status: ExecutionStatus.FAILED,
        endTime: '20240101120001000',
        errorMessage: 'Something went wrong',
      };
      mockService.fail.mockResolvedValue(mockExecution);

      const body = { errorMessage: 'Something went wrong' };
      const result = await controller.fail(mockExecutionId, body);

      expect(service.fail).toHaveBeenCalledWith(
        mockExecutionId,
        'Something went wrong',
      );
      expect(result.status).toBe(ExecutionStatus.FAILED);
      expect(result.endTime).toBeDefined();
      expect(result.errorMessage).toBe('Something went wrong');
    });

    it('should fail a pending execution', async () => {
      const mockExecution = {
        ...createMockExecution(),
        status: ExecutionStatus.FAILED,
        endTime: new Date(),
        errorMessage: 'Failed before start',
      };
      mockService.fail.mockResolvedValue(mockExecution);

      const body = { errorMessage: 'Failed before start' };
      const result = await controller.fail(mockExecutionId, body);

      expect(result.status).toBe(ExecutionStatus.FAILED);
      expect(result.errorMessage).toBe('Failed before start');
    });

    it('should throw error if execution is completed', async () => {
      const error = new Error('Cannot fail execution with status completed');
      mockService.fail.mockRejectedValue(error);

      await expect(
        controller.fail(mockExecutionId, { errorMessage: 'error' }),
      ).rejects.toThrow('Cannot fail execution with status completed');
    });
  });

  describe('cancel', () => {
    it('should cancel a pending execution', async () => {
      const mockExecution = {
        ...createMockExecution(),
        status: ExecutionStatus.CANCELLED,
        endTime: new Date(),
      };
      mockService.cancel.mockResolvedValue(mockExecution);

      const result = await controller.cancel(mockExecutionId);

      expect(service.cancel).toHaveBeenCalledWith(mockExecutionId);
      expect(result.status).toBe(ExecutionStatus.CANCELLED);
      expect(result.endTime).toBeDefined();
    });

    it('should cancel a running execution', async () => {
      const mockExecution = {
        ...createMockExecution(),
        status: ExecutionStatus.CANCELLED,
        endTime: '20240101120001000',
      };
      mockService.cancel.mockResolvedValue(mockExecution);

      const result = await controller.cancel(mockExecutionId);

      expect(result.status).toBe(ExecutionStatus.CANCELLED);
    });

    it('should throw error if execution is completed', async () => {
      const error = new Error('Cannot cancel execution with status completed');
      mockService.cancel.mockRejectedValue(error);

      await expect(controller.cancel(mockExecutionId)).rejects.toThrow(
        'Cannot cancel execution with status completed',
      );
    });

    it('should throw error if execution is failed', async () => {
      const error = new Error('Cannot cancel execution with status failed');
      mockService.cancel.mockRejectedValue(error);

      await expect(controller.cancel(mockExecutionId)).rejects.toThrow(
        'Cannot cancel execution with status failed',
      );
    });
  });
});
