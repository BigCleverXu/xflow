import { Test, TestingModule } from '@nestjs/testing';
import { WorkflowStatusHistoryController } from '@/modules/workflow-status-history/workflow-status-history.controller';
import { WorkflowStatusHistoryService } from '@/modules/workflow-status-history/workflow-status-history.service';
import { CreateWorkflowStatusHistoryDto } from '@/modules/workflow-status-history/dto/create-workflow-status-history.dto';
import { WorkflowStatusHistory } from '@/modules/workflow-status-history/entities/workflow-status-history.entity';
import { Workflow } from '@/modules/workflow/entities/workflow.entity';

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

  describe('Service Integration', () => {
    it('should call service create method with correct parameters', async () => {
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
    });
  });
});
