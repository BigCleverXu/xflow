import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { WorkflowSnapshotService } from './workflow-snapshot.service';
import { WorkflowSnapshot } from './entities/workflow-snapshot.entity';
import {
  WorkflowVersion,
  WorkflowVersionStatus,
} from '../workflow-version/entities/workflow-version.entity';
import { Workflow } from '../workflow/entities/workflow.entity';
import { CreateWorkflowSnapshotDto } from './dto/create-workflow-snapshot.dto';

describe('WorkflowSnapshotService', () => {
  let service: WorkflowSnapshotService;

  const mockSnapshotRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockVersionRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockWorkflowRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockSnapshot: WorkflowSnapshot = {
    id: 'test-snapshot-id',
    versionId: 'test-version-id',
    workflowId: 'test-workflow-id',
    definition: { nodes: [], edges: [] },
    createdAt: new Date(),
    version: {} as WorkflowVersion,
    workflow: {} as Workflow,
  };

  const mockCreateDto: CreateWorkflowSnapshotDto = {
    versionId: 'test-version-id',
    workflowId: 'test-workflow-id',
    definition: { nodes: [], edges: [] },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WorkflowSnapshotService,
        {
          provide: getRepositoryToken(WorkflowSnapshot),
          useValue: mockSnapshotRepository,
        },
        {
          provide: getRepositoryToken(WorkflowVersion),
          useValue: mockVersionRepository,
        },
        {
          provide: getRepositoryToken(Workflow),
          useValue: mockWorkflowRepository,
        },
      ],
    }).compile();

    service = module.get<WorkflowSnapshotService>(WorkflowSnapshotService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new snapshot when none exists', async () => {
      mockSnapshotRepository.findOne.mockResolvedValue(null);
      mockSnapshotRepository.create.mockReturnValue(mockSnapshot);
      mockSnapshotRepository.save.mockResolvedValue(mockSnapshot);

      const result = await service.create(mockCreateDto);

      expect(mockSnapshotRepository.findOne).toHaveBeenCalledWith({
        where: { versionId: mockCreateDto.versionId },
      });
      expect(mockSnapshotRepository.create).toHaveBeenCalledWith({
        versionId: mockCreateDto.versionId,
        workflowId: mockCreateDto.workflowId,
        definition: mockCreateDto.definition,
      });
      expect(mockSnapshotRepository.save).toHaveBeenCalledWith(mockSnapshot);
      expect(result).toEqual(mockSnapshot);
    });

    it('should update existing snapshot when one exists', async () => {
      const existingSnapshot = { ...mockSnapshot };
      const updatedDefinition = { nodes: ['node1'], edges: ['edge1'] };
      mockSnapshotRepository.findOne.mockResolvedValue(existingSnapshot);
      mockSnapshotRepository.save.mockResolvedValue({
        ...existingSnapshot,
        definition: updatedDefinition,
      });

      const result = await service.create({
        ...mockCreateDto,
        definition: updatedDefinition,
      });

      expect(mockSnapshotRepository.findOne).toHaveBeenCalledWith({
        where: { versionId: mockCreateDto.versionId },
      });
      expect(mockSnapshotRepository.save).toHaveBeenCalled();
      expect(result.definition).toEqual(updatedDefinition);
    });

    it('should create snapshot without versionId when versionId is not provided', async () => {
      const dtoWithoutVersion: CreateWorkflowSnapshotDto = {
        workflowId: 'test-workflow-id',
        definition: { nodes: [], edges: [] },
      };
      const newSnapshot = { ...mockSnapshot, versionId: null };
      mockSnapshotRepository.create.mockReturnValue(newSnapshot);
      mockSnapshotRepository.save.mockResolvedValue(newSnapshot);

      const result = await service.create(dtoWithoutVersion);

      expect(mockSnapshotRepository.findOne).not.toHaveBeenCalled();
      expect(mockSnapshotRepository.create).toHaveBeenCalledWith({
        versionId: undefined,
        workflowId: dtoWithoutVersion.workflowId,
        definition: dtoWithoutVersion.definition,
      });
      expect(result.versionId).toBeNull();
    });
  });

  describe('saveDraft', () => {
    it('should create a new draft snapshot when none exists', async () => {
      const workflowId = 'test-workflow-id';
      const definition = { nodes: ['node1'], edges: [] };

      mockWorkflowRepository.findOne.mockResolvedValue({ id: workflowId });
      mockSnapshotRepository.findOne.mockResolvedValue(null);
      mockSnapshotRepository.create.mockReturnValue({
        workflowId,
        definition,
      });
      mockSnapshotRepository.save.mockResolvedValue({
        id: 'new-draft-id',
        workflowId,
        versionId: null,
        definition,
      });

      const result = await service.saveDraft(workflowId, definition);

      expect(mockWorkflowRepository.findOne).toHaveBeenCalledWith({
        where: { id: workflowId },
      });
      expect(mockSnapshotRepository.findOne).toHaveBeenCalledWith({
        where: { workflowId, versionId: null },
      });
      expect(mockSnapshotRepository.create).toHaveBeenCalledWith({
        workflowId,
        definition,
      });
      expect(result.versionId).toBeNull();
    });

    it('should update existing draft snapshot', async () => {
      const workflowId = 'test-workflow-id';
      const definition = { nodes: ['node1'], edges: [] };
      const existingDraft = {
        id: 'existing-draft-id',
        workflowId,
        versionId: null,
        definition: { nodes: [], edges: [] },
      };

      mockWorkflowRepository.findOne.mockResolvedValue({ id: workflowId });
      mockSnapshotRepository.findOne.mockResolvedValue(existingDraft);
      mockSnapshotRepository.save.mockResolvedValue({
        ...existingDraft,
        definition,
      });

      const result = await service.saveDraft(workflowId, definition);

      expect(mockSnapshotRepository.findOne).toHaveBeenCalledWith({
        where: { workflowId, versionId: null },
      });
      expect(mockSnapshotRepository.save).toHaveBeenCalled();
      expect(result.definition).toEqual(definition);
    });

    it('should throw NotFoundException when workflow not found', async () => {
      mockWorkflowRepository.findOne.mockResolvedValue(null);

      await expect(
        service.saveDraft('non-existent-id', { nodes: [], edges: [] }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should update version snapshot when versionId is provided and version is draft', async () => {
      const workflowId = 'test-workflow-id';
      const versionId = 'test-version-id';
      const definition = { nodes: ['node1'], edges: [] };
      const existingSnapshot = {
        id: 'snapshot-id',
        workflowId,
        versionId,
        definition: { nodes: [], edges: [] },
      };

      mockWorkflowRepository.findOne.mockResolvedValue({ id: workflowId });
      mockVersionRepository.findOne.mockResolvedValue({
        id: versionId,
        status: WorkflowVersionStatus.DRAFT,
      });
      mockSnapshotRepository.findOne.mockResolvedValue(existingSnapshot);
      mockSnapshotRepository.save.mockResolvedValue({
        ...existingSnapshot,
        definition,
      });

      const result = await service.saveDraft(workflowId, definition, versionId);

      expect(mockVersionRepository.findOne).toHaveBeenCalledWith({
        where: { id: versionId },
      });
      expect(mockSnapshotRepository.findOne).toHaveBeenCalledWith({
        where: { versionId },
      });
      expect(result.definition).toEqual(definition);
    });

    it('should throw NotFoundException when versionId provided but version not found', async () => {
      const workflowId = 'test-workflow-id';
      const versionId = 'non-existent-version-id';
      const definition = { nodes: [], edges: [] };

      mockWorkflowRepository.findOne.mockResolvedValue({ id: workflowId });
      mockVersionRepository.findOne.mockResolvedValue(null);

      await expect(
        service.saveDraft(workflowId, definition, versionId),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when versionId provided but version is published', async () => {
      const workflowId = 'test-workflow-id';
      const versionId = 'published-version-id';
      const definition = { nodes: [], edges: [] };

      mockWorkflowRepository.findOne.mockResolvedValue({ id: workflowId });
      mockVersionRepository.findOne.mockResolvedValue({
        id: versionId,
        status: WorkflowVersionStatus.PUBLISHED,
      });

      await expect(
        service.saveDraft(workflowId, definition, versionId),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.saveDraft(workflowId, definition, versionId),
      ).rejects.toThrow('已发布的版本无法保存');
    });

    it('should create new snapshot when versionId provided but snapshot not found', async () => {
      const workflowId = 'test-workflow-id';
      const versionId = 'test-version-id';
      const definition = { nodes: ['node1'], edges: [] };
      const newSnapshot = {
        id: 'new-snapshot-id',
        workflowId,
        versionId,
        definition,
      };

      mockWorkflowRepository.findOne.mockResolvedValue({ id: workflowId });
      mockVersionRepository.findOne.mockResolvedValue({
        id: versionId,
        status: WorkflowVersionStatus.DRAFT,
      });
      mockSnapshotRepository.findOne.mockResolvedValue(null);
      mockSnapshotRepository.create.mockReturnValue(newSnapshot);
      mockSnapshotRepository.save.mockResolvedValue(newSnapshot);

      const result = await service.saveDraft(workflowId, definition, versionId);

      expect(mockSnapshotRepository.create).toHaveBeenCalledWith({
        workflowId,
        versionId,
        definition,
      });
      expect(result).toEqual(newSnapshot);
    });
  });

  describe('getDraft', () => {
    it('should return draft snapshot for workflow', async () => {
      const workflowId = 'test-workflow-id';
      const draftSnapshot = {
        id: 'draft-id',
        workflowId,
        versionId: null,
        definition: { nodes: [], edges: [] },
      };

      mockSnapshotRepository.findOne.mockResolvedValue(draftSnapshot);

      const result = await service.getDraft(workflowId);

      expect(mockSnapshotRepository.findOne).toHaveBeenCalledWith({
        where: { workflowId, versionId: null },
      });
      expect(result).toEqual(draftSnapshot);
    });

    it('should return null when no draft exists', async () => {
      mockSnapshotRepository.findOne.mockResolvedValue(null);

      const result = await service.getDraft('test-workflow-id');

      expect(result).toBeNull();
    });
  });

  describe('findByVersion', () => {
    it('should return snapshot for a given versionId', async () => {
      mockSnapshotRepository.findOne.mockResolvedValue(mockSnapshot);

      const result = await service.findByVersion('test-version-id');

      expect(mockSnapshotRepository.findOne).toHaveBeenCalledWith({
        where: { versionId: 'test-version-id' },
        relations: ['version', 'workflow'],
      });
      expect(result).toEqual(mockSnapshot);
    });

    it('should return null when snapshot not found', async () => {
      mockSnapshotRepository.findOne.mockResolvedValue(null);

      const result = await service.findByVersion('non-existent-id');

      expect(result).toBeNull();
    });
  });

  describe('findByWorkflow', () => {
    it('should return all snapshots for a given workflowId', async () => {
      const mockSnapshots = [
        mockSnapshot,
        { ...mockSnapshot, id: 'another-snapshot-id' },
      ];
      mockSnapshotRepository.find.mockResolvedValue(mockSnapshots);

      const result = await service.findByWorkflow('test-workflow-id');

      expect(mockSnapshotRepository.find).toHaveBeenCalledWith({
        where: { workflowId: 'test-workflow-id' },
        relations: ['version'],
        order: { createdAt: 'DESC' },
      });
      expect(result).toEqual(mockSnapshots);
    });

    it('should return empty array when no snapshots found', async () => {
      mockSnapshotRepository.find.mockResolvedValue([]);

      const result = await service.findByWorkflow('non-existent-id');

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return snapshot for a given id', async () => {
      mockSnapshotRepository.findOne.mockResolvedValue(mockSnapshot);

      const result = await service.findOne('test-snapshot-id');

      expect(mockSnapshotRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'test-snapshot-id' },
        relations: ['version', 'workflow'],
      });
      expect(result).toEqual(mockSnapshot);
    });

    it('should throw NotFoundException when snapshot not found', async () => {
      mockSnapshotRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        'Workflow snapshot with id non-existent-id not found',
      );
    });
  });

  describe('restore', () => {
    it('should return definition for a given versionId', async () => {
      mockSnapshotRepository.findOne.mockResolvedValue(mockSnapshot);

      const result = await service.restore('test-version-id');

      expect(mockSnapshotRepository.findOne).toHaveBeenCalledWith({
        where: { versionId: 'test-version-id' },
        relations: ['version', 'workflow'],
      });
      expect(result).toEqual(mockSnapshot.definition);
    });

    it('should throw NotFoundException when snapshot not found for restore', async () => {
      mockSnapshotRepository.findOne.mockResolvedValue(null);

      await expect(service.restore('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.restore('non-existent-id')).rejects.toThrow(
        'Workflow snapshot for version non-existent-id not found',
      );
    });
  });
});
