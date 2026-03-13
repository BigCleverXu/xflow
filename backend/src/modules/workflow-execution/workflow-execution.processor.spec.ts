import { Test, TestingModule } from '@nestjs/testing';
import { WorkflowExecutionProcessor } from './workflow-execution.processor';
import { WorkflowService } from '../workflow/workflow.service';
import { WorkflowExecutionService } from './workflow-execution.service';
import { ExecutionStatus } from './entities/workflow-execution.entity';
import { WorkflowExecutionEvent } from './events/workflow-execution.events';

describe('WorkflowExecutionProcessor', () => {
  let processor: WorkflowExecutionProcessor;
  let workflowService: WorkflowService;
  let executionService: WorkflowExecutionService;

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
    workflowService = module.get<WorkflowService>(WorkflowService);
    executionService = module.get<WorkflowExecutionService>(
      WorkflowExecutionService,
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
      inputVariables: { var1: 'value1' },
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
        mockEventData.inputVariables,
        mockEventData.executionId,
        mockEventData.executorId,
        mockEventData.executorName,
      );
      expect(mockExecutionService.updateStatus).not.toHaveBeenCalled();
    });

    it('should handle execution with empty inputVariables', async () => {
      const eventDataWithEmptyVars = {
        ...mockEventData,
        inputVariables: {},
      };
      const mockResult = {
        executionId: 'execution-123',
        status: 'completed',
        output: {},
        startTime: '20240101120000000',
        endTime: '20240101120001000',
      };

      mockWorkflowService.executeWithProgress.mockResolvedValue(mockResult);

      await processor.handleExecuteEvent(eventDataWithEmptyVars);

      expect(mockWorkflowService.executeWithProgress).toHaveBeenCalledWith(
        eventDataWithEmptyVars.workflowId,
        eventDataWithEmptyVars.versionNumber,
        {},
        eventDataWithEmptyVars.executionId,
        eventDataWithEmptyVars.executorId,
        eventDataWithEmptyVars.executorName,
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
