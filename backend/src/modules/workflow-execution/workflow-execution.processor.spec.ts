import { Test, TestingModule } from '@nestjs/testing';
import { WorkflowService } from '@/modules/workflow/workflow.service';
import { ExecutionStatus } from '@/modules/workflow-execution/entities/workflow-execution.entity';
import { WorkflowExecutionProcessor } from '@/modules/workflow-execution/workflow-execution.processor';
import { WorkflowExecutionService } from '@/modules/workflow-execution/workflow-execution.service';

describe('WorkflowExecutionProcessor', () => {
  let processor: WorkflowExecutionProcessor;

  const mockWorkflowService = {
    executeWithProgress: jest.fn(),
  };

  const mockExecutionService = {
    updateStatus: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WorkflowExecutionProcessor,
        {
          provide: WorkflowService,
          useValue: mockWorkflowService,
        },
        {
          provide: WorkflowExecutionService,
          useValue: mockExecutionService,
        },
      ],
    }).compile();

    processor = module.get<WorkflowExecutionProcessor>(
      WorkflowExecutionProcessor,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(processor).toBeDefined();
  });

  describe('handleExecuteEvent', () => {
    const mockEventData = {
      executionId: 'execution-123',
      workflowId: 'workflow-123',
      versionNumber: 1,
      inputData: { var1: 'value1' },
      executorId: 'user-123',
      executorName: 'Test User',
    };

    it('should execute workflow successfully', async () => {
      const mockResult = {
        executionId: 'execution-123',
        status: 'completed',
        output: { result: 'success' },
        startTime: '20240101120000000',
        endTime: '20240101120001000',
      };

      mockWorkflowService.executeWithProgress.mockResolvedValue(mockResult);

      await processor.handleExecuteEvent(mockEventData);

      expect(mockWorkflowService.executeWithProgress).toHaveBeenCalledWith(
        mockEventData.workflowId,
        mockEventData.versionNumber,
        mockEventData.inputData,
        mockEventData.executionId,
        mockEventData.executorId,
        mockEventData.executorName,
      );
      expect(mockExecutionService.updateStatus).not.toHaveBeenCalled();
    });

    it('should handle execution with empty inputData', async () => {
      const eventDataWithEmptyData = {
        ...mockEventData,
        inputData: {},
      };
      const mockResult = {
        executionId: 'execution-123',
        status: 'completed',
        output: {},
        startTime: '20240101120000000',
        endTime: '20240101120001000',
      };

      mockWorkflowService.executeWithProgress.mockResolvedValue(mockResult);

      await processor.handleExecuteEvent(eventDataWithEmptyData);

      expect(mockWorkflowService.executeWithProgress).toHaveBeenCalledWith(
        eventDataWithEmptyData.workflowId,
        eventDataWithEmptyData.versionNumber,
        {},
        eventDataWithEmptyData.executionId,
        eventDataWithEmptyData.executorId,
        eventDataWithEmptyData.executorName,
      );
    });

    it('should update status to FAILED when execution fails', async () => {
      const error = new Error('Execution failed');
      mockWorkflowService.executeWithProgress.mockRejectedValue(error);

      await processor.handleExecuteEvent(mockEventData);

      expect(mockExecutionService.updateStatus).toHaveBeenCalledWith(
        mockEventData.executionId,
        ExecutionStatus.FAILED,
        undefined,
        'Execution failed',
      );
    });

    it('should handle error without message', async () => {
      const error = new Error();
      mockWorkflowService.executeWithProgress.mockRejectedValue(error);

      await processor.handleExecuteEvent(mockEventData);

      expect(mockExecutionService.updateStatus).toHaveBeenCalledWith(
        mockEventData.executionId,
        ExecutionStatus.FAILED,
        undefined,
        'Unknown error',
      );
    });

    it('should handle non-Error exception', async () => {
      mockWorkflowService.executeWithProgress.mockRejectedValue('string error');

      await processor.handleExecuteEvent(mockEventData);

      expect(mockExecutionService.updateStatus).toHaveBeenCalledWith(
        mockEventData.executionId,
        ExecutionStatus.FAILED,
        undefined,
        'Unknown error',
      );
    });

    it('should handle cancelled workflow', async () => {
      const mockResult = {
        executionId: 'execution-123',
        status: 'cancelled',
        output: {},
        startTime: '20240101120000000',
        endTime: '20240101120001000',
      };

      mockWorkflowService.executeWithProgress.mockResolvedValue(mockResult);

      await processor.handleExecuteEvent(mockEventData);

      expect(mockWorkflowService.executeWithProgress).toHaveBeenCalled();
      expect(mockExecutionService.updateStatus).not.toHaveBeenCalled();
    });

    it('should handle failed workflow result', async () => {
      const mockResult = {
        executionId: 'execution-123',
        status: 'failed',
        output: {},
        startTime: '20240101120000000',
        endTime: '20240101120001000',
      };

      mockWorkflowService.executeWithProgress.mockResolvedValue(mockResult);

      await processor.handleExecuteEvent(mockEventData);

      expect(mockWorkflowService.executeWithProgress).toHaveBeenCalled();
      expect(mockExecutionService.updateStatus).not.toHaveBeenCalled();
    });
  });
});
