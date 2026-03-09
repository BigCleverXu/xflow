import { Test, TestingModule } from '@nestjs/testing';
import { HttpStatus } from '@nestjs/common';
import { WorkflowController } from './workflow.controller';
import {
  WorkflowService,
  QueryWorkflowDto,
  PaginatedResult,
  ExecutionInfoResult,
} from './workflow.service';
import { CreateWorkflowDto } from './dto/create-workflow.dto';
import { UpdateWorkflowDto } from './dto/update-workflow.dto';
import { ExecuteWorkflowDto } from './dto/execute-workflow.dto';
import { Workflow, WorkflowStatus } from './entities/workflow.entity';

describe('WorkflowController', () => {
  let controller: WorkflowController;
  let service: WorkflowService;

  const mockWorkflow = {
    id: 'test-uuid-1234',
    instanceId: 'wf_abcdefghijklmnop',
    name: 'Test Workflow',
    description: 'Test Description',
    status: WorkflowStatus.DRAFT,
    currentVersion: 1,
    currentVersionStatus: 'draft',
    latestPublishedVersion: null,
    latestPublishedAt: null,
    creatorId: 'user-uuid-1234',
    creatorName: 'Test User',
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
    updatedAt: new Date('2024-01-01T00:00:00.000Z'),
    deletedAt: null,
  } as unknown as Workflow;

  const mockPublishedWorkflow = {
    ...mockWorkflow,
    id: 'published-uuid-1234',
    status: WorkflowStatus.PUBLISHED,
    latestPublishedVersion: 1,
    latestPublishedAt: new Date('2024-01-02T00:00:00.000Z'),
  } as unknown as Workflow;

  const mockExecutionInfo: ExecutionInfoResult = {
    workflowId: 'test-uuid-1234',
    executionUrl: 'http://localhost:3000/workflow/test-uuid-1234/execute',
    inputVariables: [
      { id: 'var1', name: 'input1', type: 'string', required: true },
    ],
    outputVariables: [{ id: 'var2', name: 'output1', type: 'string' }],
  };

  const mockExecutionResult = {
    executionId: 'exec-uuid-1234',
    status: 'completed',
    output: { result: 'success' },
    startTime: new Date('2024-01-01T00:00:00.000Z'),
    endTime: new Date('2024-01-01T00:00:01.000Z'),
  };

  const mockWorkflowService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    copy: jest.fn(),
    publish: jest.fn(),
    execute: jest.fn(),
    findByInstanceId: jest.fn(),
    getExecutionInfo: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WorkflowController],
      providers: [
        {
          provide: WorkflowService,
          useValue: mockWorkflowService,
        },
      ],
    }).compile();

    controller = module.get<WorkflowController>(WorkflowController);
    service = module.get<WorkflowService>(WorkflowService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a workflow successfully', async () => {
      const createDto: CreateWorkflowDto = {
        name: 'New Workflow',
        description: 'New Description',
        creatorId: 'user-uuid-1234',
        creatorName: 'Test User',
      };

      mockWorkflowService.create.mockResolvedValue(mockWorkflow);

      const result = await controller.create(createDto);

      expect(service.create).toHaveBeenCalledWith(createDto);
      expect(result).toEqual(mockWorkflow);
    });

    it('should create a workflow with minimal required fields', async () => {
      const createDto: CreateWorkflowDto = {
        name: 'Minimal Workflow',
        creatorId: 'user-uuid-1234',
        creatorName: 'Test User',
      };

      mockWorkflowService.create.mockResolvedValue(mockWorkflow);

      const result = await controller.create(createDto);

      expect(service.create).toHaveBeenCalledWith(createDto);
      expect(result).toEqual(mockWorkflow);
    });
  });

  describe('findAll', () => {
    it('should return paginated workflows', async () => {
      const query: QueryWorkflowDto = { page: 1, limit: 10 };
      const paginatedResult: PaginatedResult<Workflow> = {
        items: [mockWorkflow],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      };

      mockWorkflowService.findAll.mockResolvedValue(paginatedResult);

      const result = await controller.findAll(query);

      expect(service.findAll).toHaveBeenCalledWith(query);
      expect(result).toEqual(paginatedResult);
      expect(result.items).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('should filter workflows by status', async () => {
      const query: QueryWorkflowDto = {
        page: 1,
        limit: 10,
        status: WorkflowStatus.DRAFT,
      };
      const paginatedResult: PaginatedResult<Workflow> = {
        items: [mockWorkflow],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      };

      mockWorkflowService.findAll.mockResolvedValue(paginatedResult);

      const result = await controller.findAll(query);

      expect(service.findAll).toHaveBeenCalledWith(query);
      expect(result.items[0].status).toBe(WorkflowStatus.DRAFT);
    });

    it('should filter workflows by creatorId', async () => {
      const query: QueryWorkflowDto = {
        page: 1,
        limit: 10,
        creatorId: 'user-uuid-1234',
      };
      const paginatedResult: PaginatedResult<Workflow> = {
        items: [mockWorkflow],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      };

      mockWorkflowService.findAll.mockResolvedValue(paginatedResult);

      const result = await controller.findAll(query);

      expect(service.findAll).toHaveBeenCalledWith(query);
      expect(result.items[0].creatorId).toBe('user-uuid-1234');
    });

    it('should filter workflows by name', async () => {
      const query: QueryWorkflowDto = {
        page: 1,
        limit: 10,
        name: 'Test',
      };
      const paginatedResult: PaginatedResult<Workflow> = {
        items: [mockWorkflow],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      };

      mockWorkflowService.findAll.mockResolvedValue(paginatedResult);

      const result = await controller.findAll(query);

      expect(service.findAll).toHaveBeenCalledWith(query);
      expect(result.items[0].name).toContain('Test');
    });

    it('should return empty array when no workflows found', async () => {
      const query: QueryWorkflowDto = { page: 1, limit: 10 };
      const paginatedResult: PaginatedResult<Workflow> = {
        items: [],
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
      };

      mockWorkflowService.findAll.mockResolvedValue(paginatedResult);

      const result = await controller.findAll(query);

      expect(result.items).toHaveLength(0);
      expect(result.total).toBe(0);
    });

    it('should return multiple pages correctly', async () => {
      const query: QueryWorkflowDto = { page: 2, limit: 5 };
      const paginatedResult: PaginatedResult<Workflow> = {
        items: [mockWorkflow],
        total: 11,
        page: 2,
        limit: 5,
        totalPages: 3,
      };

      mockWorkflowService.findAll.mockResolvedValue(paginatedResult);

      const result = await controller.findAll(query);

      expect(result.page).toBe(2);
      expect(result.totalPages).toBe(3);
      expect(result.total).toBe(11);
    });
  });

  describe('findOne', () => {
    it('should return a workflow by id', async () => {
      mockWorkflowService.findOne.mockResolvedValue(mockWorkflow);

      const result = await controller.findOne('test-uuid-1234');

      expect(service.findOne).toHaveBeenCalledWith('test-uuid-1234');
      expect(result).toEqual(mockWorkflow);
    });

    it('should return workflow with instanceId', async () => {
      mockWorkflowService.findOne.mockResolvedValue(mockWorkflow);

      const result = await controller.findOne('test-uuid-1234');

      expect(result.instanceId).toBe('wf_abcdefghijklmnop');
    });
  });

  describe('getExecutionInfo', () => {
    it('should return execution info for a workflow', async () => {
      mockWorkflowService.getExecutionInfo.mockResolvedValue(mockExecutionInfo);

      const result = await controller.getExecutionInfo('test-uuid-1234');

      expect(service.getExecutionInfo).toHaveBeenCalledWith('test-uuid-1234');
      expect(result).toEqual(mockExecutionInfo);
      expect(result.workflowId).toBe('test-uuid-1234');
      expect(result.inputVariables).toHaveLength(1);
      expect(result.outputVariables).toHaveLength(1);
    });

    it('should return execution info with correct URL', async () => {
      mockWorkflowService.getExecutionInfo.mockResolvedValue(mockExecutionInfo);

      const result = await controller.getExecutionInfo('test-uuid-1234');

      expect(result.executionUrl).toBe(
        'http://localhost:3000/workflow/test-uuid-1234/execute',
      );
    });
  });

  describe('update', () => {
    it('should update a workflow successfully', async () => {
      const updateDto: UpdateWorkflowDto = { name: 'Updated Workflow' };
      const updatedWorkflow = { ...mockWorkflow, ...updateDto };

      mockWorkflowService.update.mockResolvedValue(updatedWorkflow);

      const result = await controller.update('test-uuid-1234', updateDto);

      expect(service.update).toHaveBeenCalledWith('test-uuid-1234', updateDto);
      expect(result.name).toBe('Updated Workflow');
    });

    it('should update workflow description', async () => {
      const updateDto: UpdateWorkflowDto = {
        description: 'Updated Description',
      };
      const updatedWorkflow = { ...mockWorkflow, ...updateDto };

      mockWorkflowService.update.mockResolvedValue(updatedWorkflow);

      const result = await controller.update('test-uuid-1234', updateDto);

      expect(result.description).toBe('Updated Description');
    });

    it('should update multiple fields', async () => {
      const updateDto: UpdateWorkflowDto = {
        name: 'Updated Name',
        description: 'Updated Description',
      };
      const updatedWorkflow = { ...mockWorkflow, ...updateDto };

      mockWorkflowService.update.mockResolvedValue(updatedWorkflow);

      const result = await controller.update('test-uuid-1234', updateDto);

      expect(result.name).toBe('Updated Name');
      expect(result.description).toBe('Updated Description');
    });
  });

  describe('remove', () => {
    it('should remove a workflow successfully', async () => {
      mockWorkflowService.remove.mockResolvedValue(undefined);

      const result = await controller.remove('test-uuid-1234');

      expect(service.remove).toHaveBeenCalledWith('test-uuid-1234');
      expect(result).toBeNull();
    });
  });

  describe('copy', () => {
    it('should copy a workflow successfully', async () => {
      const body = {
        creatorId: 'user-uuid-5678',
        creatorName: 'Another User',
      };
      const copiedWorkflow = {
        ...mockWorkflow,
        id: 'copied-uuid-1234',
        name: 'Test Workflow (副本)',
        creatorId: body.creatorId,
        creatorName: body.creatorName,
      };

      mockWorkflowService.copy.mockResolvedValue(copiedWorkflow);

      const result = await controller.copy('test-uuid-1234', body);

      expect(service.copy).toHaveBeenCalledWith(
        'test-uuid-1234',
        body.creatorId,
        body.creatorName,
      );
      expect(result.name).toContain('副本');
      expect(result.creatorId).toBe(body.creatorId);
    });

    it('should copy workflow with new instanceId', async () => {
      const body = {
        creatorId: 'user-uuid-5678',
        creatorName: 'Another User',
      };
      const copiedWorkflow = {
        ...mockWorkflow,
        id: 'copied-uuid-1234',
        instanceId: 'wf_newinstanceid123',
        name: 'Test Workflow (副本)',
      };

      mockWorkflowService.copy.mockResolvedValue(copiedWorkflow);

      const result = await controller.copy('test-uuid-1234', body);

      expect(result.instanceId).not.toBe(mockWorkflow.instanceId);
    });
  });

  describe('publish', () => {
    it('should publish a workflow successfully', async () => {
      mockWorkflowService.publish.mockResolvedValue(mockPublishedWorkflow);

      const result = await controller.publish('test-uuid-1234');

      expect(service.publish).toHaveBeenCalledWith('test-uuid-1234', undefined);
      expect(result.status).toBe(WorkflowStatus.PUBLISHED);
      expect(result.latestPublishedVersion).toBe(1);
    });

    it('should set latestPublishedAt when publishing', async () => {
      mockWorkflowService.publish.mockResolvedValue(mockPublishedWorkflow);

      const result = await controller.publish('test-uuid-1234');

      expect(result.latestPublishedAt).toBeInstanceOf(Date);
    });
  });

  describe('execute', () => {
    it('should execute a workflow successfully', async () => {
      const executeDto: ExecuteWorkflowDto = {
        variables: { input1: 'value1' },
      };

      mockWorkflowService.execute.mockResolvedValue(mockExecutionResult);

      const result = await controller.execute('test-uuid-1234', executeDto);

      expect(service.execute).toHaveBeenCalledWith(
        'test-uuid-1234',
        executeDto,
      );
      expect(result.code).toBe(HttpStatus.OK);
      expect(result.message).toBe('执行成功');
      expect(result.data.executionId).toBe('exec-uuid-1234');
      expect(result.data.status).toBe('completed');
    });

    it('should return execution result with ISO string dates', async () => {
      const executeDto: ExecuteWorkflowDto = {
        variables: { input1: 'value1' },
      };

      mockWorkflowService.execute.mockResolvedValue(mockExecutionResult);

      const result = await controller.execute('test-uuid-1234', executeDto);

      expect(result.data.startTime).toBe(
        mockExecutionResult.startTime.toISOString(),
      );
      expect(result.data.endTime).toBe(
        mockExecutionResult.endTime.toISOString(),
      );
    });

    it('should execute workflow with empty variables', async () => {
      const executeDto: ExecuteWorkflowDto = {};

      mockWorkflowService.execute.mockResolvedValue(mockExecutionResult);

      const result = await controller.execute('test-uuid-1234', executeDto);

      expect(service.execute).toHaveBeenCalledWith(
        'test-uuid-1234',
        executeDto,
      );
      expect(result.code).toBe(HttpStatus.OK);
    });

    it('should return output from execution', async () => {
      const executeDto: ExecuteWorkflowDto = {
        variables: { input1: 'value1' },
      };

      mockWorkflowService.execute.mockResolvedValue(mockExecutionResult);

      const result = await controller.execute('test-uuid-1234', executeDto);

      expect(result.data.output).toEqual({ result: 'success' });
    });
  });

  describe('executeByInstanceId', () => {
    it('should execute a workflow by instanceId', async () => {
      const executeDto: ExecuteWorkflowDto = {
        variables: { input1: 'value1' },
      };
      const workflowWithInstanceId = {
        ...mockWorkflow,
        id: 'workflow-id-123',
      };

      mockWorkflowService.findByInstanceId.mockResolvedValue(
        workflowWithInstanceId,
      );
      mockWorkflowService.execute.mockResolvedValue(mockExecutionResult);

      const result = await controller.executeByInstanceId(
        'wf_abcdefghijklmnop',
        executeDto,
      );

      expect(service.findByInstanceId).toHaveBeenCalledWith(
        'wf_abcdefghijklmnop',
      );
      expect(service.execute).toHaveBeenCalledWith(
        workflowWithInstanceId.id,
        executeDto,
      );
      expect(result.code).toBe(HttpStatus.OK);
      expect(result.message).toBe('执行成功');
    });

    it('should return execution result with correct data', async () => {
      const executeDto: ExecuteWorkflowDto = {
        variables: { input1: 'value1' },
      };

      mockWorkflowService.findByInstanceId.mockResolvedValue(mockWorkflow);
      mockWorkflowService.execute.mockResolvedValue(mockExecutionResult);

      const result = await controller.executeByInstanceId(
        'wf_abcdefghijklmnop',
        executeDto,
      );

      expect(result.data.executionId).toBe('exec-uuid-1234');
      expect(result.data.status).toBe('completed');
      expect(result.data.output).toEqual({ result: 'success' });
    });

    it('should execute workflow with empty variables by instanceId', async () => {
      const executeDto: ExecuteWorkflowDto = {};

      mockWorkflowService.findByInstanceId.mockResolvedValue(mockWorkflow);
      mockWorkflowService.execute.mockResolvedValue(mockExecutionResult);

      const result = await controller.executeByInstanceId(
        'wf_abcdefghijklmnop',
        executeDto,
      );

      expect(result.code).toBe(HttpStatus.OK);
    });
  });

  describe('getExecutionInfoByInstanceId', () => {
    it('should return execution info by instanceId', async () => {
      mockWorkflowService.findByInstanceId.mockResolvedValue(mockWorkflow);
      mockWorkflowService.getExecutionInfo.mockResolvedValue(mockExecutionInfo);

      const result = await controller.getExecutionInfoByInstanceId(
        'wf_abcdefghijklmnop',
      );

      expect(service.findByInstanceId).toHaveBeenCalledWith(
        'wf_abcdefghijklmnop',
      );
      expect(service.getExecutionInfo).toHaveBeenCalledWith(mockWorkflow.id);
      expect(result).toEqual(mockExecutionInfo);
    });

    it('should return execution info with correct workflowId', async () => {
      mockWorkflowService.findByInstanceId.mockResolvedValue(mockWorkflow);
      mockWorkflowService.getExecutionInfo.mockResolvedValue(mockExecutionInfo);

      const result = await controller.getExecutionInfoByInstanceId(
        'wf_abcdefghijklmnop',
      );

      expect(result.workflowId).toBe('test-uuid-1234');
    });

    it('should return input and output variables', async () => {
      mockWorkflowService.findByInstanceId.mockResolvedValue(mockWorkflow);
      mockWorkflowService.getExecutionInfo.mockResolvedValue(mockExecutionInfo);

      const result = await controller.getExecutionInfoByInstanceId(
        'wf_abcdefghijklmnop',
      );

      expect(result.inputVariables).toBeDefined();
      expect(result.outputVariables).toBeDefined();
      expect(result.inputVariables).toHaveLength(1);
      expect(result.outputVariables).toHaveLength(1);
    });
  });
});
