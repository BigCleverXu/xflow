import { Test, TestingModule } from '@nestjs/testing';
import { WorkflowStatusHistoryController } from './workflow-status-history.controller';
import { WorkflowStatusHistoryService } from './workflow-status-history.service';
import { CreateWorkflowStatusHistoryDto } from './dto/create-workflow-status-history.dto';
import { WorkflowStatusHistory } from './entities/workflow-status-history.entity';
import { Workflow } from '../workflow/entities/workflow.entity';

describe('WorkflowStatusHistoryController', () => {
  let controller: WorkflowStatusHistoryController;
  let service: WorkflowStatusHistoryService;

  const mockStatusHistory: WorkflowStatusHistory = {
    id: 'test-history-id',
    workflowId: 'test-workflow-id',
    fromStatus: 'draft',
    toStatus: 'published',
    changedAt: new Date('2024-01-01T00:00:00.000Z'),
    changedById: 'test-user-id',
    changedByName: 'Test User',
    reason: 'Initial publish',
    workflow: {} as Workflow,
  };

  const mockService = {
    create: jest.fn(),
    findByWorkflow: jest.fn(),
    findOne: jest.fn(),
    findLatest: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WorkflowStatusHistoryController],
      providers: [
        {
          provide: WorkflowStatusHistoryService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<WorkflowStatusHistoryController>(
      WorkflowStatusHistoryController,
    );
    service = module.get<WorkflowStatusHistoryService>(
      WorkflowStatusHistoryService,
    );

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a status history record', async () => {
      const createDto: CreateWorkflowStatusHistoryDto = {
        workflowId: 'test-workflow-id',
        fromStatus: 'draft',
        toStatus: 'published',
        changedById: 'test-user-id',
        changedByName: 'Test User',
        reason: 'Initial publish',
      };

      mockService.create.mockResolvedValue(mockStatusHistory);

      const result = await controller.create(createDto);

      expect(mockService.create).toHaveBeenCalledWith(
        createDto.workflowId,
        createDto,
      );
      expect(result).toEqual(mockStatusHistory);
    });

    it('should create a status history without fromStatus', async () => {
      const createDto: CreateWorkflowStatusHistoryDto = {
        workflowId: 'test-workflow-id',
        toStatus: 'draft',
        changedById: 'test-user-id',
        changedByName: 'Test User',
      };

      const historyWithoutFromStatus = {
        ...mockStatusHistory,
        fromStatus: undefined,
        toStatus: 'draft',
      };

      mockService.create.mockResolvedValue(historyWithoutFromStatus);

      const result = await controller.create(createDto);

      expect(mockService.create).toHaveBeenCalledWith(
        createDto.workflowId,
        createDto,
      );
      expect(result.fromStatus).toBeUndefined();
    });

    it('should create a status history without reason', async () => {
      const createDto: CreateWorkflowStatusHistoryDto = {
        workflowId: 'test-workflow-id',
        fromStatus: 'published',
        toStatus: 'archived',
        changedById: 'test-user-id',
        changedByName: 'Test User',
      };

      const historyWithoutReason = {
        ...mockStatusHistory,
        toStatus: 'archived',
        reason: undefined,
      };

      mockService.create.mockResolvedValue(historyWithoutReason);

      const result = await controller.create(createDto);

      expect(mockService.create).toHaveBeenCalledWith(
        createDto.workflowId,
        createDto,
      );
      expect(result.reason).toBeUndefined();
    });

    it('should pass all dto fields correctly', async () => {
      const createDto: CreateWorkflowStatusHistoryDto = {
        workflowId: 'workflow-123',
        fromStatus: 'draft',
        toStatus: 'published',
        changedById: 'user-456',
        changedByName: 'Admin User',
        reason: 'Ready for production',
      };

      mockService.create.mockResolvedValue({
        ...mockStatusHistory,
        ...createDto,
      });

      const result = await controller.create(createDto);

      expect(mockService.create).toHaveBeenCalledWith(
        'workflow-123',
        expect.objectContaining({
          fromStatus: 'draft',
          toStatus: 'published',
          changedById: 'user-456',
          changedByName: 'Admin User',
          reason: 'Ready for production',
        }),
      );
      expect(result.workflowId).toBe('workflow-123');
      expect(result.toStatus).toBe('published');
    });
  });

  describe('findByWorkflow', () => {
    it('should return all status history for a given workflowId', async () => {
      const workflowId = 'test-workflow-id';
      const mockHistoryList = [
        mockStatusHistory,
        {
          ...mockStatusHistory,
          id: 'another-history-id',
          fromStatus: 'published',
          toStatus: 'archived',
        },
      ] as WorkflowStatusHistory[];

      mockService.findByWorkflow.mockResolvedValue(mockHistoryList);

      const result = await controller.findByWorkflow(workflowId);

      expect(mockService.findByWorkflow).toHaveBeenCalledWith(workflowId);
      expect(result).toEqual(mockHistoryList);
      expect(result).toHaveLength(2);
    });

    it('should return empty array when no history found', async () => {
      mockService.findByWorkflow.mockResolvedValue([]);

      const result = await controller.findByWorkflow(
        'non-existent-workflow-id',
      );

      expect(mockService.findByWorkflow).toHaveBeenCalledWith(
        'non-existent-workflow-id',
      );
      expect(result).toEqual([]);
      expect(result).toHaveLength(0);
    });

    it('should return history with correct order', async () => {
      const workflowId = 'test-workflow-id';
      const orderedHistory = [
        {
          ...mockStatusHistory,
          id: 'history-3',
          changedAt: new Date('2024-01-03'),
        },
        {
          ...mockStatusHistory,
          id: 'history-2',
          changedAt: new Date('2024-01-02'),
        },
        {
          ...mockStatusHistory,
          id: 'history-1',
          changedAt: new Date('2024-01-01'),
        },
      ] as WorkflowStatusHistory[];

      mockService.findByWorkflow.mockResolvedValue(orderedHistory);

      const result = await controller.findByWorkflow(workflowId);

      expect(mockService.findByWorkflow).toHaveBeenCalledWith(workflowId);
      expect(result).toEqual(orderedHistory);
    });

    it('should return history with all fields populated', async () => {
      const workflowId = 'test-workflow-id';
      const fullHistory = [
        {
          ...mockStatusHistory,
          workflow: {
            id: workflowId,
            name: 'Test Workflow',
          } as Workflow,
        },
      ] as WorkflowStatusHistory[];

      mockService.findByWorkflow.mockResolvedValue(fullHistory);

      const result = await controller.findByWorkflow(workflowId);

      expect(result[0].workflow).toBeDefined();
      expect(result[0].workflow.id).toBe(workflowId);
    });
  });

  describe('findOne', () => {
    it('should return a status history record for a given id', async () => {
      const id = 'test-history-id';

      mockService.findOne.mockResolvedValue(mockStatusHistory);

      const result = await controller.findOne(id);

      expect(mockService.findOne).toHaveBeenCalledWith(id);
      expect(result).toEqual(mockStatusHistory);
    });

    it('should throw NotFoundException when history not found', async () => {
      const { NotFoundException } = await import('@nestjs/common');
      mockService.findOne.mockRejectedValue(
        new NotFoundException(
          'Workflow status history with id non-existent-id not found',
        ),
      );

      await expect(controller.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should return history with all fields', async () => {
      const id = 'test-history-id';
      const fullHistory = {
        ...mockStatusHistory,
        workflow: {
          id: 'test-workflow-id',
          name: 'Test Workflow',
        } as Workflow,
      };

      mockService.findOne.mockResolvedValue(fullHistory);

      const result = await controller.findOne(id);

      expect(result.id).toBe(id);
      expect(result.workflowId).toBe('test-workflow-id');
      expect(result.fromStatus).toBe('draft');
      expect(result.toStatus).toBe('published');
      expect(result.changedById).toBe('test-user-id');
      expect(result.changedByName).toBe('Test User');
      expect(result.reason).toBe('Initial publish');
    });
  });

  describe('findLatest', () => {
    it('should return the latest status history for a given workflowId', async () => {
      const workflowId = 'test-workflow-id';
      const latestHistory = {
        ...mockStatusHistory,
        id: 'latest-history-id',
        changedAt: new Date('2024-01-15'),
      };

      mockService.findLatest.mockResolvedValue(latestHistory);

      const result = await controller.findLatest(workflowId);

      expect(mockService.findLatest).toHaveBeenCalledWith(workflowId);
      expect(result).toEqual(latestHistory);
    });

    it('should return null when no history exists', async () => {
      mockService.findLatest.mockResolvedValue(null);

      const result = await controller.findLatest('non-existent-workflow-id');

      expect(mockService.findLatest).toHaveBeenCalledWith(
        'non-existent-workflow-id',
      );
      expect(result).toBeNull();
    });

    it('should return the most recent history record', async () => {
      const workflowId = 'test-workflow-id';
      const mostRecentHistory = {
        ...mockStatusHistory,
        id: 'most-recent-id',
        changedAt: new Date('2024-12-31T23:59:59.999Z'),
        toStatus: 'archived',
      };

      mockService.findLatest.mockResolvedValue(mostRecentHistory);

      const result = await controller.findLatest(workflowId);

      expect(result).not.toBeNull();
      expect(result!.id).toBe('most-recent-id');
      expect(result!.toStatus).toBe('archived');
    });

    it('should handle workflow with single history record', async () => {
      const workflowId = 'test-workflow-id';
      const singleHistory = {
        ...mockStatusHistory,
        id: 'only-history-id',
      };

      mockService.findLatest.mockResolvedValue(singleHistory);

      const result = await controller.findLatest(workflowId);

      expect(mockService.findLatest).toHaveBeenCalledWith(workflowId);
      expect(result).toEqual(singleHistory);
    });
  });

  describe('Service Integration', () => {
    it('should call service methods with correct parameters', async () => {
      const createDto: CreateWorkflowStatusHistoryDto = {
        workflowId: 'workflow-1',
        toStatus: 'published',
        changedById: 'user-1',
        changedByName: 'User One',
      };

      mockService.create.mockResolvedValue(mockStatusHistory);
      await controller.create(createDto);

      expect(service.create).toHaveBeenCalledTimes(1);
      expect(service.create).toHaveBeenLastCalledWith('workflow-1', createDto);

      mockService.findByWorkflow.mockResolvedValue([]);
      await controller.findByWorkflow('workflow-1');

      expect(service.findByWorkflow).toHaveBeenCalledTimes(1);

      mockService.findOne.mockResolvedValue(mockStatusHistory);
      await controller.findOne('history-1');

      expect(service.findOne).toHaveBeenCalledTimes(1);

      mockService.findLatest.mockResolvedValue(null);
      await controller.findLatest('workflow-1');

      expect(service.findLatest).toHaveBeenCalledTimes(1);
    });
  });
});
