import { Test, TestingModule } from '@nestjs/testing';
import { WorkflowSnapshotController } from '@/modules/workflow-snapshot/workflow-snapshot.controller';
import { WorkflowSnapshotService } from '@/modules/workflow-snapshot/workflow-snapshot.service';
import { CreateWorkflowSnapshotDto } from '@/modules/workflow-snapshot/dto/create-workflow-snapshot.dto';
import { WorkflowSnapshot } from '@/modules/workflow-snapshot/entities/workflow-snapshot.entity';
import { WorkflowVersion } from '@/modules/workflow-version/entities/workflow-version.entity';
import { Workflow } from '@/modules/workflow/entities/workflow.entity';

describe('WorkflowSnapshotController', () => {
  let controller: WorkflowSnapshotController;
  let service: WorkflowSnapshotService;

  const mockSnapshot: WorkflowSnapshot = {
    id: 'test-snapshot-id',
    versionId: 'test-version-id',
    workflowId: 'test-workflow-id',
    definition: { nodes: [], edges: [] },
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
    version: {} as WorkflowVersion,
    workflow: {} as Workflow,
  };

  const mockService = {
    create: jest.fn(),
    saveDraft: jest.fn(),
    getDraft: jest.fn(),
    findByVersion: jest.fn(),
    findByWorkflow: jest.fn(),
    restore: jest.fn(),
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WorkflowSnapshotController],
      providers: [
        {
          provide: WorkflowSnapshotService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<WorkflowSnapshotController>(
      WorkflowSnapshotController,
    );
    service = module.get<WorkflowSnapshotService>(WorkflowSnapshotService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a workflow snapshot', async () => {
      const createDto: CreateWorkflowSnapshotDto = {
        versionId: 'test-version-id',
        workflowId: 'test-workflow-id',
        definition: { nodes: [], edges: [] },
      };

      mockService.create.mockResolvedValue(mockSnapshot);

      const result = await controller.create(createDto);

      expect(mockService.create).toHaveBeenCalledWith(createDto);
      expect(result).toEqual(mockSnapshot);
    });

    it('should create a snapshot without versionId', async () => {
      const createDto: CreateWorkflowSnapshotDto = {
        workflowId: 'test-workflow-id',
        definition: { nodes: [], edges: [] },
      };

      const snapshotWithoutVersion = {
        ...mockSnapshot,
        versionId: undefined,
      };

      mockService.create.mockResolvedValue(snapshotWithoutVersion);

      const result = await controller.create(createDto);

      expect(mockService.create).toHaveBeenCalledWith(createDto);
      expect(result.versionId).toBeUndefined();
    });

    it('should pass definition object correctly', async () => {
      const complexDefinition = {
        nodes: [
          { id: 'node-1', type: 'start-node', x: 100, y: 200 },
          { id: 'node-2', type: 'end-node', x: 300, y: 200 },
        ],
        edges: [{ id: 'edge-1', source: 'node-1', target: 'node-2' }],
      };

      const createDto: CreateWorkflowSnapshotDto = {
        versionId: 'test-version-id',
        workflowId: 'test-workflow-id',
        definition: complexDefinition,
      };

      mockService.create.mockResolvedValue({
        ...mockSnapshot,
        definition: complexDefinition,
      });

      const result = await controller.create(createDto);

      expect(mockService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          definition: complexDefinition,
        }),
      );
      expect(result.definition).toEqual(complexDefinition);
    });
  });

  describe('saveDraft', () => {
    it('should save a draft snapshot', async () => {
      const workflowId = 'test-workflow-id';
      const body = {
        definition: { nodes: ['node1'], edges: [] },
      };

      const draftSnapshot = {
        ...mockSnapshot,
        versionId: undefined,
        workflowId,
        definition: body.definition,
      };

      mockService.saveDraft.mockResolvedValue(draftSnapshot);

      const result = await controller.saveDraft(workflowId, body);

      expect(mockService.saveDraft).toHaveBeenCalledWith(
        workflowId,
        body.definition,
        undefined,
      );
      expect(result).toEqual(draftSnapshot);
    });

    it('should save a draft snapshot with versionId', async () => {
      const workflowId = 'test-workflow-id';
      const versionId = 'test-version-id';
      const body = {
        definition: { nodes: ['node1'], edges: [] },
        versionId,
      };

      mockService.saveDraft.mockResolvedValue(mockSnapshot);

      const result = await controller.saveDraft(workflowId, body);

      expect(mockService.saveDraft).toHaveBeenCalledWith(
        workflowId,
        body.definition,
        versionId,
      );
      expect(result).toEqual(mockSnapshot);
    });

    it('should handle complex definition in draft', async () => {
      const workflowId = 'test-workflow-id';
      const complexDefinition = {
        nodes: [
          {
            id: 'start-1',
            type: 'start-node',
            x: 200,
            y: 300,
            text: '开始',
            properties: { data: '', text: '开始' },
          },
          {
            id: 'http-1',
            type: 'http-node',
            x: 400,
            y: 300,
            text: 'HTTP请求',
            properties: { url: 'https://api.example.com', method: 'GET' },
          },
          {
            id: 'end-1',
            type: 'end-node',
            x: 600,
            y: 300,
            text: '结束',
            properties: { data: '', text: '结束' },
          },
        ],
        edges: [
          { id: 'edge-1', source: 'start-1', target: 'http-1' },
          { id: 'edge-2', source: 'http-1', target: 'end-1' },
        ],
      };

      const body = { definition: complexDefinition };

      const draftSnapshot = {
        ...mockSnapshot,
        versionId: undefined,
        definition: complexDefinition,
      };

      mockService.saveDraft.mockResolvedValue(draftSnapshot);

      const result = await controller.saveDraft(workflowId, body);

      expect(mockService.saveDraft).toHaveBeenCalledWith(
        workflowId,
        complexDefinition,
        undefined,
      );
      expect(result.definition).toEqual(complexDefinition);
    });
  });

  describe('getDraft', () => {
    it('should return draft snapshot for workflow', async () => {
      const workflowId = 'test-workflow-id';
      const draftSnapshot = {
        ...mockSnapshot,
        versionId: undefined,
        workflowId,
      };

      mockService.getDraft.mockResolvedValue(draftSnapshot);

      const result = await controller.getDraft(workflowId);

      expect(mockService.getDraft).toHaveBeenCalledWith(workflowId);
      expect(result).toEqual(draftSnapshot);
    });

    it('should return null when no draft exists', async () => {
      mockService.getDraft.mockResolvedValue(null);

      const result = await controller.getDraft('non-existent-workflow-id');

      expect(mockService.getDraft).toHaveBeenCalledWith(
        'non-existent-workflow-id',
      );
      expect(result).toBeNull();
    });
  });

  describe('findByVersion', () => {
    it('should return snapshot for a given versionId', async () => {
      const versionId = 'test-version-id';

      mockService.findByVersion.mockResolvedValue(mockSnapshot);

      const result = await controller.findByVersion(versionId);

      expect(mockService.findByVersion).toHaveBeenCalledWith(versionId);
      expect(result).toEqual(mockSnapshot);
    });

    it('should return null when snapshot not found', async () => {
      mockService.findByVersion.mockResolvedValue(null);

      const result = await controller.findByVersion('non-existent-version-id');

      expect(mockService.findByVersion).toHaveBeenCalledWith(
        'non-existent-version-id',
      );
      expect(result).toBeNull();
    });
  });

  describe('findByWorkflow', () => {
    it('should return all snapshots for a given workflowId', async () => {
      const workflowId = 'test-workflow-id';
      const mockSnapshots = [
        mockSnapshot,
        { ...mockSnapshot, id: 'another-snapshot-id' },
      ] as WorkflowSnapshot[];

      mockService.findByWorkflow.mockResolvedValue(mockSnapshots);

      const result = await controller.findByWorkflow(workflowId);

      expect(mockService.findByWorkflow).toHaveBeenCalledWith(workflowId);
      expect(result).toEqual(mockSnapshots);
      expect(result).toHaveLength(2);
    });

    it('should return empty array when no snapshots found', async () => {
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

    it('should return snapshots with correct order', async () => {
      const workflowId = 'test-workflow-id';
      const orderedSnapshots = [
        {
          ...mockSnapshot,
          id: 'snapshot-3',
          createdAt: new Date('2024-01-03'),
        },
        {
          ...mockSnapshot,
          id: 'snapshot-2',
          createdAt: new Date('2024-01-02'),
        },
        {
          ...mockSnapshot,
          id: 'snapshot-1',
          createdAt: new Date('2024-01-01'),
        },
      ] as WorkflowSnapshot[];

      mockService.findByWorkflow.mockResolvedValue(orderedSnapshots);

      const result = await controller.findByWorkflow(workflowId);

      expect(mockService.findByWorkflow).toHaveBeenCalledWith(workflowId);
      expect(result).toEqual(orderedSnapshots);
    });
  });

  describe('restore', () => {
    it('should restore snapshot and return definition', async () => {
      const versionId = 'test-version-id';
      const definition = { nodes: ['node1'], edges: ['edge1'] };

      mockService.restore.mockResolvedValue(definition);

      const result = await controller.restore(versionId);

      expect(mockService.restore).toHaveBeenCalledWith(versionId);
      expect(result).toEqual(definition);
    });

    it('should return complex definition on restore', async () => {
      const versionId = 'test-version-id';
      const complexDefinition = {
        nodes: [
          { id: 'start-1', type: 'start-node', x: 200, y: 300 },
          { id: 'http-1', type: 'http-node', x: 400, y: 300 },
          { id: 'end-1', type: 'end-node', x: 600, y: 300 },
        ],
        edges: [
          { id: 'edge-1', source: 'start-1', target: 'http-1' },
          { id: 'edge-2', source: 'http-1', target: 'end-1' },
        ],
      };

      mockService.restore.mockResolvedValue(complexDefinition);

      const result = await controller.restore(versionId);

      expect(mockService.restore).toHaveBeenCalledWith(versionId);
      expect(result).toEqual(complexDefinition);
      expect(result.nodes).toHaveLength(3);
      expect(result.edges).toHaveLength(2);
    });
  });

  describe('findOne', () => {
    it('should return snapshot for a given id', async () => {
      const id = 'test-snapshot-id';

      mockService.findOne.mockResolvedValue(mockSnapshot);

      const result = await controller.findOne(id);

      expect(mockService.findOne).toHaveBeenCalledWith(id);
      expect(result).toEqual(mockSnapshot);
    });

    it('should throw NotFoundException when snapshot not found', async () => {
      const { NotFoundException } = await import('@nestjs/common');
      mockService.findOne.mockRejectedValue(
        new NotFoundException(
          'Workflow snapshot with id non-existent-id not found',
        ),
      );

      await expect(controller.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('Service Integration', () => {
    it('should call service methods with correct parameters', async () => {
      const createDto: CreateWorkflowSnapshotDto = {
        versionId: 'version-1',
        workflowId: 'workflow-1',
        definition: { nodes: [], edges: [] },
      };

      mockService.create.mockResolvedValue(mockSnapshot);
      await controller.create(createDto);

      expect(service.create).toHaveBeenCalledTimes(1);
      expect(service.create).toHaveBeenLastCalledWith(createDto);

      mockService.saveDraft.mockResolvedValue(mockSnapshot);
      await controller.saveDraft('workflow-1', { definition: {} });

      expect(service.saveDraft).toHaveBeenCalledTimes(1);

      mockService.getDraft.mockResolvedValue(null);
      await controller.getDraft('workflow-1');

      expect(service.getDraft).toHaveBeenCalledTimes(1);

      mockService.findByVersion.mockResolvedValue(null);
      await controller.findByVersion('version-1');

      expect(service.findByVersion).toHaveBeenCalledTimes(1);

      mockService.findByWorkflow.mockResolvedValue([]);
      await controller.findByWorkflow('workflow-1');

      expect(service.findByWorkflow).toHaveBeenCalledTimes(1);

      mockService.restore.mockResolvedValue({});
      await controller.restore('version-1');

      expect(service.restore).toHaveBeenCalledTimes(1);

      mockService.findOne.mockResolvedValue(mockSnapshot);
      await controller.findOne('snapshot-1');

      expect(service.findOne).toHaveBeenCalledTimes(1);
    });
  });
});
