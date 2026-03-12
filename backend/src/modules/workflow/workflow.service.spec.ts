import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { PaginationService } from '../../common/services/pagination.service';
import { PrismaService } from '../../prisma/prisma.service';
import { WorkflowExecutionLogService } from '../workflow-execution-log/workflow-execution-log.service';
import { WorkflowStatusHistoryService } from '../workflow-status-history/workflow-status-history.service';
import { WorkflowVersionStatus } from '../workflow-version/entities/workflow-version.entity';
import { CreateWorkflowDto } from './dto/create-workflow.dto';
import { UpdateWorkflowDto } from './dto/update-workflow.dto';
import { Workflow, WorkflowStatus } from './entities/workflow.entity';
import { WorkflowService } from './workflow.service';

describe('WorkflowService', () => {
  let service: WorkflowService;

  const mockWorkflow = {
    id: 'test-uuid-1234',
    name: 'Test Workflow',
    description: 'Test Description',
    status: WorkflowStatus.DRAFT,
    currentVersion: 1,
    latestPublishedVersion: null,
    latestPublishedAt: null,
    creatorId: 'user-uuid-1234',
    creatorName: 'Test User',
    createdAt: '20240101120000000',
    updatedAt: '20240101120000000',
    deletedAt: null,
  } as unknown as Workflow;

  const mockPrismaService: any = {
    workflow: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
    workflowVersion: {
      create: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
    },
    workflowSnapshot: {
      create: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
    },
    workflowExecution: {
      create: jest.fn(),
      update: jest.fn(),
    },
    workflowNodeExecutionLog: {
      create: jest.fn(),
    },
    $transaction: jest.fn((fn: any) => fn(mockPrismaService)),
    findUniqueWithSoftDelete: jest.fn(),
    deleteWithSoftDelete: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn().mockReturnValue('http://localhost:3000'),
  };

  const mockExecutionLogService = {
    create: jest.fn().mockResolvedValue({}),
    resetSequence: jest.fn(),
    getSequence: jest.fn().mockReturnValue(1),
  };

  const mockStatusHistoryService = {
    create: jest.fn(),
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
        WorkflowService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: WorkflowStatusHistoryService,
          useValue: mockStatusHistoryService,
        },
        {
          provide: WorkflowExecutionLogService,
          useValue: mockExecutionLogService,
        },
        {
          provide: PaginationService,
          useValue: mockPaginationService,
        },
      ],
    }).compile();

    service = module.get<WorkflowService>(WorkflowService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a workflow with default status, version, and initial snapshot with default nodes', async () => {
      const createDto: CreateWorkflowDto = {
        name: 'New Workflow',
        description: 'New Description',
        creatorId: 'user-uuid-1234',
        creatorName: 'Test User',
      };

      const savedWorkflow = {
        id: 'new-uuid-1234',
        ...createDto,
        instanceId: 'wf_xxxxxxxxxxxxxxxx',
        status: WorkflowStatus.DRAFT,
        currentVersion: 1,
        currentVersionStatus: 'draft',
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: undefined,
      } as unknown as Workflow;

      const savedVersion = {
        id: 'version-uuid-1234',
        workflowId: savedWorkflow.id,
        versionNumber: 1,
        description: '初始版本',
        creatorId: createDto.creatorId,
        creatorName: createDto.creatorName,
        status: WorkflowVersionStatus.DRAFT,
      };

      const expectedDefinition = {
        nodes: [],
        edges: [],
      };

      mockPrismaService.workflow.findFirst.mockResolvedValue(null);
      mockPrismaService.workflow.create.mockResolvedValue(savedWorkflow);
      mockPrismaService.workflowVersion.create.mockResolvedValue(savedVersion);
      mockPrismaService.workflowSnapshot.create.mockResolvedValue({
        workflowId: savedWorkflow.id,
        versionId: savedVersion.id,
        definition: expectedDefinition,
      });

      const result = await service.create(createDto);

      expect(result.status).toBe(WorkflowStatus.DRAFT);
      expect(result.currentVersion).toBe(1);
    });

    it('should throw BadRequestException if workflow name already exists', async () => {
      const createDto: CreateWorkflowDto = {
        name: 'Existing Workflow',
        description: 'New Description',
        creatorId: 'user-uuid-1234',
        creatorName: 'Test User',
      };

      mockPrismaService.workflow.findFirst.mockResolvedValue({
        id: 'existing-uuid',
        name: 'Existing Workflow',
      });

      await expect(service.create(createDto)).rejects.toThrow(
        BadRequestException,
      );
      expect(mockPrismaService.workflow.findFirst).toHaveBeenCalledWith({
        where: {
          name: 'Existing Workflow',
          deletedAt: null,
        },
      });
    });
  });

  describe('findAll', () => {
    it('should return paginated workflows', async () => {
      mockPaginationService.paginate.mockResolvedValue({
        items: [mockWorkflow],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(result.items).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBe(1);
    });

    it('should filter by creatorId', async () => {
      mockPaginationService.paginate.mockResolvedValue({
        items: [mockWorkflow],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });

      await service.findAll({
        page: 1,
        limit: 10,
        creatorId: 'user-uuid-1234',
      });

      expect(mockPaginationService.paginate).toHaveBeenCalledWith(
        mockPrismaService.workflow,
        expect.objectContaining({
          where: { creatorId: 'user-uuid-1234', deletedAt: null },
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should return a workflow by id', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        mockWorkflow,
      );

      const result = await service.findOne('test-uuid-1234');

      expect(mockPrismaService.findUniqueWithSoftDelete).toHaveBeenCalledWith(
        'workflow',
        { where: { id: 'test-uuid-1234' } },
      );
      expect(result).toEqual(mockWorkflow);
    });

    it('should throw NotFoundException if workflow not found', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a workflow', async () => {
      const updateDto: UpdateWorkflowDto = { name: 'Updated Workflow' };
      const updatedWorkflow = { ...mockWorkflow, ...updateDto };

      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        mockWorkflow,
      );
      mockPrismaService.workflow.findFirst.mockResolvedValue(null);
      mockPrismaService.workflow.update.mockResolvedValue(updatedWorkflow);

      const result = await service.update('test-uuid-1234', updateDto);

      expect(mockPrismaService.findUniqueWithSoftDelete).toHaveBeenCalled();
      expect(mockPrismaService.workflow.update).toHaveBeenCalled();
      expect(result.name).toBe('Updated Workflow');
    });

    it('should throw NotFoundException if workflow not found', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(null);

      await expect(
        service.update('non-existent-id', { name: 'Updated' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if updating name to an existing one', async () => {
      const updateDto: UpdateWorkflowDto = { name: 'Existing Workflow' };

      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        mockWorkflow,
      );
      mockPrismaService.workflow.findFirst.mockResolvedValue({
        id: 'another-uuid',
        name: 'Existing Workflow',
      });

      await expect(service.update('test-uuid-1234', updateDto)).rejects.toThrow(
        BadRequestException,
      );
      expect(mockPrismaService.workflow.findFirst).toHaveBeenCalledWith({
        where: {
          name: 'Existing Workflow',
          deletedAt: null,
          NOT: { id: 'test-uuid-1234' },
        },
      });
    });

    it('should allow updating name to the same name', async () => {
      const updateDto: UpdateWorkflowDto = { name: 'Test Workflow' };
      const updatedWorkflow = { ...mockWorkflow, ...updateDto };

      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        mockWorkflow,
      );
      mockPrismaService.workflow.findFirst.mockResolvedValue(null);
      mockPrismaService.workflow.update.mockResolvedValue(updatedWorkflow);

      const result = await service.update('test-uuid-1234', updateDto);

      expect(mockPrismaService.workflow.findFirst).toHaveBeenCalledWith({
        where: {
          name: 'Test Workflow',
          deletedAt: null,
          NOT: { id: 'test-uuid-1234' },
        },
      });
      expect(result.name).toBe('Test Workflow');
    });
  });

  describe('remove', () => {
    it('should soft delete a workflow', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(
        mockWorkflow,
      );
      mockPrismaService.deleteWithSoftDelete.mockResolvedValue({
        ...mockWorkflow,
        deletedAt: new Date('2024-01-01T12:00:00.000Z'),
      });

      await service.remove('test-uuid-1234');

      expect(mockPrismaService.findUniqueWithSoftDelete).toHaveBeenCalled();
      expect(mockPrismaService.deleteWithSoftDelete).toHaveBeenCalledWith(
        'workflow',
        { where: { id: 'test-uuid-1234' } },
      );
    });

    it('should throw NotFoundException if workflow not found', async () => {
      mockPrismaService.findUniqueWithSoftDelete.mockResolvedValue(null);

      await expect(service.remove('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
