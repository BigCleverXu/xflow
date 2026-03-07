import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { WorkflowService } from './workflow.service';
import { Workflow, WorkflowStatus } from './entities/workflow.entity';
import {
  WorkflowVersion,
  WorkflowVersionStatus,
} from '../workflow-version/entities/workflow-version.entity';
import { WorkflowSnapshot } from '../workflow-snapshot/entities/workflow-snapshot.entity';
import { WorkflowExecution } from '../workflow-execution/entities/workflow-execution.entity';
import { CreateWorkflowDto } from './dto/create-workflow.dto';
import { UpdateWorkflowDto } from './dto/update-workflow.dto';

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
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
    updatedAt: new Date('2024-01-01T00:00:00.000Z'),
    deletedAt: null,
  } as unknown as Workflow;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findAndCount: jest.fn(),
  };

  const mockVersionRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
  };

  const mockSnapshotRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
  };

  const mockExecutionRepository = {
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockQueryRunner = {
    connect: jest.fn(),
    startTransaction: jest.fn(),
    commitTransaction: jest.fn(),
    rollbackTransaction: jest.fn(),
    release: jest.fn(),
    manager: {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    },
  };

  const mockDataSource = {
    createQueryRunner: jest.fn().mockReturnValue(mockQueryRunner),
  };

  const mockConfigService = {
    get: jest.fn().mockReturnValue('http://localhost:3000'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WorkflowService,
        {
          provide: getRepositoryToken(Workflow),
          useValue: mockRepository,
        },
        {
          provide: getRepositoryToken(WorkflowVersion),
          useValue: mockVersionRepository,
        },
        {
          provide: getRepositoryToken(WorkflowSnapshot),
          useValue: mockSnapshotRepository,
        },
        {
          provide: getRepositoryToken(WorkflowExecution),
          useValue: mockExecutionRepository,
        },
        {
          provide: DataSource,
          useValue: mockDataSource,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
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
        status: WorkflowStatus.DRAFT,
        currentVersion: 1,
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
        nodes: [
          {
            id: 'start-node-default',
            type: 'start-node',
            x: 200,
            y: 300,
            text: '开始',
            properties: {
              data: '',
              text: '开始',
            },
          },
          {
            id: 'end-node-default',
            type: 'end-node',
            x: 600,
            y: 300,
            text: '结束',
            properties: {
              data: '',
              text: '结束',
            },
          },
        ],
        edges: [],
      };

      const savedSnapshot = {
        workflowId: savedWorkflow.id,
        versionId: 'version-uuid-1234',
        definition: expectedDefinition,
      };

      mockQueryRunner.manager.create
        .mockReturnValueOnce(savedWorkflow)
        .mockReturnValueOnce(savedVersion)
        .mockReturnValueOnce(savedSnapshot);
      mockQueryRunner.manager.save
        .mockResolvedValueOnce(savedWorkflow)
        .mockResolvedValueOnce(savedVersion)
        .mockResolvedValueOnce({});

      const result = await service.create(createDto);

      expect(mockQueryRunner.connect).toHaveBeenCalled();
      expect(mockQueryRunner.startTransaction).toHaveBeenCalled();
      expect(mockQueryRunner.manager.create).toHaveBeenCalledTimes(3);
      expect(mockQueryRunner.manager.save).toHaveBeenCalledTimes(3);
      expect(mockQueryRunner.commitTransaction).toHaveBeenCalled();
      expect(mockQueryRunner.release).toHaveBeenCalled();
      expect(result.status).toBe(WorkflowStatus.DRAFT);
      expect(result.currentVersion).toBe(1);
    });

    it('should create snapshot with start and end nodes', async () => {
      const createDto: CreateWorkflowDto = {
        name: 'New Workflow',
        description: 'New Description',
        creatorId: 'user-uuid-1234',
        creatorName: 'Test User',
      };

      const savedWorkflow = {
        id: 'new-uuid-1234',
        ...createDto,
        status: WorkflowStatus.DRAFT,
        currentVersion: 1,
      } as unknown as Workflow;

      const savedVersion = {
        id: 'version-uuid-1234',
        workflowId: savedWorkflow.id,
        versionNumber: 1,
      };

      let capturedSnapshot: any;
      mockQueryRunner.manager.create
        .mockReturnValueOnce(savedWorkflow)
        .mockReturnValueOnce(savedVersion)
        .mockImplementationOnce((entity, data) => {
          capturedSnapshot = data;
          return data;
        });
      mockQueryRunner.manager.save
        .mockResolvedValueOnce(savedWorkflow)
        .mockResolvedValueOnce(savedVersion)
        .mockResolvedValueOnce({});

      await service.create(createDto);

      expect(capturedSnapshot.definition.nodes).toHaveLength(2);
      expect(capturedSnapshot.definition.edges).toHaveLength(0);

      const startNode = capturedSnapshot.definition.nodes.find(
        (n: any) => n.id === 'start-node-default',
      );
      expect(startNode).toBeDefined();
      expect(startNode.type).toBe('start-node');
      expect(startNode.x).toBe(200);
      expect(startNode.y).toBe(300);
      expect(startNode.text).toBe('开始');
      expect(startNode.properties.text).toBe('开始');

      const endNode = capturedSnapshot.definition.nodes.find(
        (n: any) => n.id === 'end-node-default',
      );
      expect(endNode).toBeDefined();
      expect(endNode.type).toBe('end-node');
      expect(endNode.x).toBe(600);
      expect(endNode.y).toBe(300);
      expect(endNode.text).toBe('结束');
      expect(endNode.properties.text).toBe('结束');
    });

    it('should rollback transaction on error', async () => {
      const createDto: CreateWorkflowDto = {
        name: 'New Workflow',
        description: 'New Description',
        creatorId: 'user-uuid-1234',
        creatorName: 'Test User',
      };

      mockQueryRunner.manager.create.mockReturnValue({});
      mockQueryRunner.manager.save.mockRejectedValue(
        new Error('Database error'),
      );

      await expect(service.create(createDto)).rejects.toThrow('Database error');

      expect(mockQueryRunner.rollbackTransaction).toHaveBeenCalled();
      expect(mockQueryRunner.release).toHaveBeenCalled();
    });

    it('should create version with DRAFT status by default', async () => {
      const createDto: CreateWorkflowDto = {
        name: 'New Workflow',
        description: 'New Description',
        creatorId: 'user-uuid-1234',
        creatorName: 'Test User',
      };

      const savedWorkflow = {
        id: 'new-uuid-1234',
        ...createDto,
        status: WorkflowStatus.DRAFT,
        currentVersion: 1,
      } as unknown as Workflow;

      let capturedVersion: any;
      mockQueryRunner.manager.create
        .mockReturnValueOnce(savedWorkflow)
        .mockImplementationOnce((entity, data) => {
          capturedVersion = data;
          return data;
        })
        .mockReturnValueOnce({});
      mockQueryRunner.manager.save
        .mockResolvedValueOnce(savedWorkflow)
        .mockResolvedValueOnce({})
        .mockResolvedValueOnce({});

      await service.create(createDto);

      expect(capturedVersion.status).toBe(WorkflowVersionStatus.DRAFT);
    });
  });

  describe('findAll', () => {
    it('should return paginated workflows', async () => {
      const workflows = [mockWorkflow];
      mockRepository.findAndCount.mockResolvedValue([workflows, 1]);

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(mockRepository.findAndCount).toHaveBeenCalledWith({
        where: {},
        skip: 0,
        take: 10,
        order: { createdAt: 'DESC' },
      });
      expect(result.items).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBe(1);
    });

    it('should filter by status', async () => {
      mockRepository.findAndCount.mockResolvedValue([[mockWorkflow], 1]);

      await service.findAll({
        page: 1,
        limit: 10,
        status: WorkflowStatus.DRAFT,
      });

      expect(mockRepository.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { status: WorkflowStatus.DRAFT },
        }),
      );
    });

    it('should filter by creatorId', async () => {
      mockRepository.findAndCount.mockResolvedValue([[mockWorkflow], 1]);

      await service.findAll({
        page: 1,
        limit: 10,
        creatorId: 'user-uuid-1234',
      });

      expect(mockRepository.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { creatorId: 'user-uuid-1234' },
        }),
      );
    });

    it('should return workflows with latestPublishedVersion and latestPublishedAt fields', async () => {
      const publishedWorkflow = {
        ...mockWorkflow,
        status: WorkflowStatus.PUBLISHED,
        latestPublishedVersion: 1,
        latestPublishedAt: new Date('2024-01-02T00:00:00.000Z'),
      } as unknown as Workflow;

      mockRepository.findAndCount.mockResolvedValue([[publishedWorkflow], 1]);

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(result.items).toHaveLength(1);
      expect(result.items[0].latestPublishedVersion).toBe(1);
      expect(result.items[0].latestPublishedAt).toEqual(
        new Date('2024-01-02T00:00:00.000Z'),
      );
    });
  });

  describe('findOne', () => {
    it('should return a workflow by id', async () => {
      mockRepository.findOne.mockResolvedValue(mockWorkflow);

      const result = await service.findOne('test-uuid-1234');

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'test-uuid-1234' },
      });
      expect(result).toEqual(mockWorkflow);
    });

    it('should throw NotFoundException if workflow not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a workflow', async () => {
      const updateDto: UpdateWorkflowDto = { name: 'Updated Workflow' };
      const updatedWorkflow = { ...mockWorkflow, ...updateDto };

      mockRepository.findOne.mockResolvedValue(mockWorkflow);
      mockRepository.save.mockResolvedValue(updatedWorkflow);

      const result = await service.update('test-uuid-1234', updateDto);

      expect(mockRepository.findOne).toHaveBeenCalled();
      expect(mockRepository.save).toHaveBeenCalled();
      expect(result.name).toBe('Updated Workflow');
    });

    it('should throw NotFoundException if workflow not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update('non-existent-id', { name: 'Updated' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should soft delete a workflow', async () => {
      mockRepository.findOne.mockResolvedValue(mockWorkflow);
      mockRepository.save.mockResolvedValue({
        ...mockWorkflow,
        deletedAt: new Date(),
      });

      await service.remove('test-uuid-1234');

      expect(mockRepository.findOne).toHaveBeenCalled();
      expect(mockRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          deletedAt: expect.any(Date),
        }),
      );
    });

    it('should throw NotFoundException if workflow not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.remove('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findByStatus', () => {
    it('should return workflows by status', async () => {
      const workflows = [mockWorkflow];
      mockRepository.find.mockResolvedValue(workflows);

      const result = await service.findByStatus(WorkflowStatus.DRAFT);

      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { status: WorkflowStatus.DRAFT },
        order: { createdAt: 'DESC' },
      });
      expect(result).toEqual(workflows);
    });
  });

  describe('publish', () => {
    it('should publish a workflow and update status to PUBLISHED', async () => {
      const currentVersion = {
        id: 'version-id',
        workflowId: 'test-uuid-1234',
        versionNumber: 1,
        status: WorkflowVersionStatus.DRAFT,
      } as WorkflowVersion;

      const publishedWorkflow = {
        ...mockWorkflow,
        status: WorkflowStatus.PUBLISHED,
        currentVersion: 1,
      };

      mockRepository.findOne.mockResolvedValueOnce(mockWorkflow);
      mockVersionRepository.findOne.mockResolvedValueOnce(currentVersion);

      mockQueryRunner.manager.findOne.mockResolvedValueOnce(null);
      mockQueryRunner.manager.save
        .mockResolvedValueOnce(currentVersion)
        .mockResolvedValueOnce(publishedWorkflow);

      const result = await service.publish('test-uuid-1234');

      expect(mockQueryRunner.commitTransaction).toHaveBeenCalled();
      expect(result.status).toBe(WorkflowStatus.PUBLISHED);
    });

    it('should throw NotFoundException if workflow not found', async () => {
      mockQueryRunner.manager.findOne.mockResolvedValue(null);

      await expect(service.publish('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should update current version status to PUBLISHED when publishing workflow', async () => {
      const currentVersion = {
        id: 'version-id',
        workflowId: 'test-uuid-1234',
        versionNumber: 1,
        status: WorkflowVersionStatus.DRAFT,
      } as WorkflowVersion;

      const publishedWorkflow = {
        ...mockWorkflow,
        status: WorkflowStatus.PUBLISHED,
        currentVersion: 1,
      };

      mockRepository.findOne.mockResolvedValueOnce(mockWorkflow);
      mockVersionRepository.findOne.mockResolvedValueOnce(currentVersion);

      mockQueryRunner.manager.findOne.mockResolvedValueOnce(null);

      let savedVersionCall: any;
      mockQueryRunner.manager.save
        .mockImplementationOnce((entity: any) => {
          savedVersionCall = entity;
          return Promise.resolve({
            ...currentVersion,
            status: WorkflowVersionStatus.PUBLISHED,
          });
        })
        .mockResolvedValueOnce(publishedWorkflow);

      await service.publish('test-uuid-1234');

      expect(savedVersionCall.status).toBe(WorkflowVersionStatus.PUBLISHED);
      expect(mockQueryRunner.commitTransaction).toHaveBeenCalled();
    });

    it('should update latestPublishedVersion and latestPublishedAt when publishing workflow', async () => {
      const currentVersion = {
        id: 'version-id',
        workflowId: 'test-uuid-1234',
        versionNumber: 2,
        status: WorkflowVersionStatus.DRAFT,
      } as WorkflowVersion;

      const workflowBeforePublish = {
        ...mockWorkflow,
        currentVersion: 2,
        latestPublishedVersion: null,
        latestPublishedAt: null,
      };

      let savedWorkflowCall: any;
      mockRepository.findOne.mockResolvedValueOnce(workflowBeforePublish);
      mockVersionRepository.findOne.mockResolvedValueOnce(currentVersion);

      mockQueryRunner.manager.findOne.mockResolvedValueOnce(null);
      mockQueryRunner.manager.save
        .mockResolvedValueOnce({
          ...currentVersion,
          status: WorkflowVersionStatus.PUBLISHED,
        })
        .mockImplementationOnce((entity: any) => {
          savedWorkflowCall = entity;
          return Promise.resolve({
            ...workflowBeforePublish,
            status: WorkflowStatus.PUBLISHED,
            latestPublishedVersion: 2,
            latestPublishedAt: expect.any(Date),
          });
        });

      const result = await service.publish('test-uuid-1234');

      expect(savedWorkflowCall.status).toBe(WorkflowStatus.PUBLISHED);
      expect(savedWorkflowCall.latestPublishedVersion).toBe(2);
      expect(savedWorkflowCall.latestPublishedAt).toBeInstanceOf(Date);
      expect(result.status).toBe(WorkflowStatus.PUBLISHED);
    });

    it('should throw NotFoundException if current version not found', async () => {
      mockRepository.findOne.mockResolvedValueOnce(mockWorkflow);
      mockVersionRepository.findOne.mockResolvedValueOnce(null);

      await expect(service.publish('test-uuid-1234')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should rollback transaction on error during publish', async () => {
      const currentVersion = {
        id: 'version-id',
        workflowId: 'test-uuid-1234',
        versionNumber: 1,
        status: WorkflowVersionStatus.DRAFT,
      } as WorkflowVersion;

      mockRepository.findOne.mockResolvedValueOnce(mockWorkflow);
      mockVersionRepository.findOne.mockResolvedValueOnce(currentVersion);
      mockQueryRunner.manager.findOne.mockResolvedValueOnce(null);
      mockQueryRunner.manager.save.mockRejectedValue(
        new Error('Database error'),
      );

      await expect(service.publish('test-uuid-1234')).rejects.toThrow(
        'Database error',
      );

      expect(mockQueryRunner.rollbackTransaction).toHaveBeenCalled();
      expect(mockQueryRunner.release).toHaveBeenCalled();
    });
  });

  describe('Reference Parameter Parsing', () => {
    it('should parse $variable.path reference', () => {
      const context = new Map<string, any>();
      context.set('input', { url: 'https://api.example.com' });

      const serviceAny = service as any;
      const result = serviceAny.parseReferenceParams('$input.url', context);

      expect(result).toBe('https://api.example.com');
    });

    it('should parse nested $variable.path reference', () => {
      const context = new Map<string, any>();
      context.set('input', { data: { name: 'test' } });

      const serviceAny = service as any;
      const result = serviceAny.parseReferenceParams(
        '$input.data.name',
        context,
      );

      expect(result).toBe('test');
    });

    it('should parse {{variable}} reference', () => {
      const context = new Map<string, any>();
      context.set('input', { url: 'https://api.example.com' });

      const serviceAny = service as any;
      const result = serviceAny.parseReferenceParams('{{input.url}}', context);

      expect(result).toBe('https://api.example.com');
    });

    it('should parse {{variable}} with object value', () => {
      const context = new Map<string, any>();
      context.set('input', { data: { name: 'test' } });

      const serviceAny = service as any;
      const result = serviceAny.parseReferenceParams('{{input.data}}', context);

      expect(result).toEqual({ name: 'test' });
    });

    it('should throw error for unresolvable reference', () => {
      const context = new Map<string, any>();
      context.set('input', { url: 'https://api.example.com' });

      const serviceAny = service as any;
      expect(() => {
        serviceAny.parseReferenceParams('$input.missingField', context);
      }).toThrow(BadRequestException);
    });

    it('should throw error for unresolvable {{variable}} reference', () => {
      const context = new Map<string, any>();
      context.set('input', { url: 'https://api.example.com' });

      const serviceAny = service as any;
      expect(() => {
        serviceAny.parseReferenceParams('{{input.missingField}}', context);
      }).toThrow(BadRequestException);
    });

    it('should parse object with reference properties', () => {
      const context = new Map<string, any>();
      context.set('input', {
        url: 'https://api.example.com',
        method: 'POST',
      });

      const serviceAny = service as any;
      const properties = {
        url: '$input.url',
        method: '{{input.method}}',
        timeout: 5000,
      };
      const result = serviceAny.parseReferenceParams(properties, context);

      expect(result.url).toBe('https://api.example.com');
      expect(result.method).toBe('POST');
      expect(result.timeout).toBe(5000);
    });

    it('should parse array with reference items', () => {
      const context = new Map<string, any>();
      context.set('input', { items: ['a', 'b', 'c'] });

      const serviceAny = service as any;
      const result = serviceAny.parseReferenceParams(
        ['$input.items', 'static'],
        context,
      );

      expect(result[0]).toEqual(['a', 'b', 'c']);
      expect(result[1]).toBe('static');
    });

    it('should return original value for non-string values', () => {
      const context = new Map<string, any>();
      context.set('input', {});

      const serviceAny = service as any;

      expect(serviceAny.parseReferenceParams(123, context)).toBe(123);
      expect(serviceAny.parseReferenceParams(null, context)).toBe(null);
      expect(serviceAny.parseReferenceParams(true, context)).toBe(true);
    });

    it('should not parse string without reference pattern', () => {
      const context = new Map<string, any>();
      context.set('input', { url: 'https://api.example.com' });

      const serviceAny = service as any;
      const result = serviceAny.parseReferenceParams('static-url', context);

      expect(result).toBe('static-url');
    });

    it('should parse reference from node output', () => {
      const context = new Map<string, any>();
      context.set('input', { userId: '123' });
      context.set('http-node-1', { status: 200, data: { result: 'success' } });

      const serviceAny = service as any;
      const result = serviceAny.parseReferenceParams(
        '$http-node-1.data.result',
        context,
      );

      expect(result).toBe('success');
    });
  });
});
