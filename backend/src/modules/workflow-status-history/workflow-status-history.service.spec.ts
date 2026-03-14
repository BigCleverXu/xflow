import { Test, TestingModule } from '@nestjs/testing';
import { WorkflowStatusHistoryService } from '@/modules/workflow-status-history/workflow-status-history.service';
import { WorkflowStatusHistory } from '@/modules/workflow-status-history/entities/workflow-status-history.entity';
import { CreateWorkflowStatusHistoryDto } from '@/modules/workflow-status-history/dto/create-workflow-status-history.dto';
import { PrismaService } from '@/prisma/prisma.service';

describe('WorkflowStatusHistoryService', () => {
  let service: WorkflowStatusHistoryService;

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

  const mockPrismaService = {
    workflowStatusHistory: {
      create: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WorkflowStatusHistoryService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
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
      mockPrismaService.workflowStatusHistory.create.mockResolvedValue(
        mockStatusHistory,
      );

      const result = await service.create(mockWorkflowId, mockCreateDto);

      expect(
        mockPrismaService.workflowStatusHistory.create,
      ).toHaveBeenCalledWith({
        data: {
          ...mockCreateDto,
          workflowId: mockWorkflowId,
        },
      });
      expect(result).toEqual(mockStatusHistory);
    });
  });
});
