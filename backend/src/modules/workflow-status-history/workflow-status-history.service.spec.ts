import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { WorkflowStatusHistoryService } from './workflow-status-history.service';
import { WorkflowStatusHistory } from './entities/workflow-status-history.entity';
import { CreateWorkflowStatusHistoryDto } from './dto/create-workflow-status-history.dto';

describe('WorkflowStatusHistoryService', () => {
  let service: WorkflowStatusHistoryService;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockWorkflowId = 'test-workflow-id';
  const mockStatusHistoryId = 'test-status-history-id';

  const mockCreateDto: CreateWorkflowStatusHistoryDto = {
    workflowId: mockWorkflowId,
    fromStatus: 'draft',
    toStatus: 'published',
    changedById: 'user-id',
    changedByName: 'Test User',
    reason: 'Test reason',
  };

  const mockStatusHistory: WorkflowStatusHistory = {
    id: mockStatusHistoryId,
    workflowId: mockWorkflowId,
    fromStatus: 'draft',
    toStatus: 'published',
    changedAt: new Date(),
    changedById: 'user-id',
    changedByName: 'Test User',
    reason: 'Test reason',
    workflow: null as any,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WorkflowStatusHistoryService,
        {
          provide: getRepositoryToken(WorkflowStatusHistory),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<WorkflowStatusHistoryService>(
      WorkflowStatusHistoryService,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a status history record successfully', async () => {
      mockRepository.create.mockReturnValue(mockStatusHistory);
      mockRepository.save.mockResolvedValue(mockStatusHistory);

      const result = await service.create(mockWorkflowId, mockCreateDto);

      expect(mockRepository.create).toHaveBeenCalledWith({
        ...mockCreateDto,
        workflowId: mockWorkflowId,
      });
      expect(mockRepository.save).toHaveBeenCalledWith(mockStatusHistory);
      expect(result).toEqual(mockStatusHistory);
    });
  });
});
