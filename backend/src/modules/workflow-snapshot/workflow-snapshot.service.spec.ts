import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '@/prisma/prisma.service';
import { WorkflowVersion } from '@/modules/workflow-version/entities/workflow-version.entity';
import { Workflow } from '@/modules/workflow/entities/workflow.entity';
import { CreateWorkflowSnapshotDto } from '@/modules/workflow-snapshot/dto/create-workflow-snapshot.dto';
import { WorkflowSnapshot } from '@/modules/workflow-snapshot/entities/workflow-snapshot.entity';
import { WorkflowSnapshotService } from '@/modules/workflow-snapshot/workflow-snapshot.service';

describe('WorkflowSnapshotService', () => {
  let service: WorkflowSnapshotService;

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

  const mockPrismaService = {
    workflowSnapshot: {
      create: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    workflowVersion: {
      findUnique: jest.fn(),
    },
    workflow: {
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WorkflowSnapshotService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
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
      mockPrismaService.workflowSnapshot.findFirst.mockResolvedValue(null);
      mockPrismaService.workflowSnapshot.create.mockResolvedValue(mockSnapshot);

      const result = await service.create(mockCreateDto);

      expect(mockPrismaService.workflowSnapshot.findFirst).toHaveBeenCalledWith(
        {
          where: { versionId: mockCreateDto.versionId },
        },
      );
      expect(mockPrismaService.workflowSnapshot.create).toHaveBeenCalledWith({
        data: {
          versionId: mockCreateDto.versionId,
          workflowId: mockCreateDto.workflowId,
          definition: mockCreateDto.definition,
        },
      });
      expect(result).toEqual(mockSnapshot);
    });

    it('should update existing snapshot when one exists', async () => {
      const existingSnapshot = { ...mockSnapshot };
      const updatedDefinition = { nodes: ['node1'], edges: ['edge1'] };
      mockPrismaService.workflowSnapshot.findFirst.mockResolvedValue(
        existingSnapshot,
      );
      mockPrismaService.workflowSnapshot.update.mockResolvedValue({
        ...existingSnapshot,
        definition: updatedDefinition,
      });

      const result = await service.create({
        ...mockCreateDto,
        definition: updatedDefinition,
      });

      expect(mockPrismaService.workflowSnapshot.findFirst).toHaveBeenCalledWith(
        {
          where: { versionId: mockCreateDto.versionId },
        },
      );
      expect(mockPrismaService.workflowSnapshot.update).toHaveBeenCalled();
      expect(result.definition).toEqual(updatedDefinition);
    });
  });

  describe('saveDraft', () => {
    it('should create a new draft snapshot when none exists', async () => {
      const workflowId = 'test-workflow-id';
      const definition = { nodes: ['node1'], edges: [] };

      mockPrismaService.workflow.findUnique.mockResolvedValue({
        id: workflowId,
      });
      mockPrismaService.workflowSnapshot.findFirst.mockResolvedValue(null);
      mockPrismaService.workflowSnapshot.create.mockResolvedValue({
        id: 'new-draft-id',
        workflowId,
        versionId: null,
        definition,
      });

      const result = await service.saveDraft(workflowId, definition);

      expect(mockPrismaService.workflow.findUnique).toHaveBeenCalledWith({
        where: { id: workflowId },
      });
      expect(mockPrismaService.workflowSnapshot.findFirst).toHaveBeenCalledWith(
        {
          where: { workflowId, versionId: null },
        },
      );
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

      mockPrismaService.workflow.findUnique.mockResolvedValue({
        id: workflowId,
      });
      mockPrismaService.workflowSnapshot.findFirst.mockResolvedValue(
        existingDraft,
      );
      mockPrismaService.workflowSnapshot.update.mockResolvedValue({
        ...existingDraft,
        definition,
      });

      const result = await service.saveDraft(workflowId, definition);

      expect(mockPrismaService.workflowSnapshot.findFirst).toHaveBeenCalledWith(
        {
          where: { workflowId, versionId: null },
        },
      );
      expect(result.definition).toEqual(definition);
    });

    it('should throw NotFoundException when workflow not found', async () => {
      mockPrismaService.workflow.findUnique.mockResolvedValue(null);

      await expect(
        service.saveDraft('non-existent-id', { nodes: [], edges: [] }),
      ).rejects.toThrow(NotFoundException);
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

      mockPrismaService.workflowSnapshot.findFirst.mockResolvedValue(
        draftSnapshot,
      );

      const result = await service.getDraft(workflowId);

      expect(mockPrismaService.workflowSnapshot.findFirst).toHaveBeenCalledWith(
        {
          where: { workflowId, versionId: null },
        },
      );
      expect(result).toEqual(draftSnapshot);
    });

    it('should return null when no draft exists', async () => {
      mockPrismaService.workflowSnapshot.findFirst.mockResolvedValue(null);

      const result = await service.getDraft('test-workflow-id');

      expect(result).toBeNull();
    });
  });

  describe('findByVersion', () => {
    it('should return snapshot for a given versionId', async () => {
      mockPrismaService.workflowSnapshot.findFirst.mockResolvedValue(
        mockSnapshot,
      );

      const result = await service.findByVersion('test-version-id');

      expect(mockPrismaService.workflowSnapshot.findFirst).toHaveBeenCalledWith(
        {
          where: { versionId: 'test-version-id' },
          include: {
            version: true,
            workflow: true,
          },
        },
      );
      expect(result).toEqual(mockSnapshot);
    });

    it('should return null when snapshot not found', async () => {
      mockPrismaService.workflowSnapshot.findFirst.mockResolvedValue(null);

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
      mockPrismaService.workflowSnapshot.findMany.mockResolvedValue(
        mockSnapshots,
      );

      const result = await service.findByWorkflow('test-workflow-id');

      expect(mockPrismaService.workflowSnapshot.findMany).toHaveBeenCalledWith({
        where: { workflowId: 'test-workflow-id' },
        include: {
          version: true,
        },
        orderBy: { createdAt: 'desc' },
      });
      expect(result).toEqual(mockSnapshots);
    });

    it('should return empty array when no snapshots found', async () => {
      mockPrismaService.workflowSnapshot.findMany.mockResolvedValue([]);

      const result = await service.findByWorkflow('non-existent-id');

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return snapshot for a given id', async () => {
      mockPrismaService.workflowSnapshot.findUnique.mockResolvedValue(
        mockSnapshot,
      );

      const result = await service.findOne('test-snapshot-id');

      expect(
        mockPrismaService.workflowSnapshot.findUnique,
      ).toHaveBeenCalledWith({
        where: { id: 'test-snapshot-id' },
        include: {
          version: true,
          workflow: true,
        },
      });
      expect(result).toEqual(mockSnapshot);
    });

    it('should throw NotFoundException when snapshot not found', async () => {
      mockPrismaService.workflowSnapshot.findUnique.mockResolvedValue(null);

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
      mockPrismaService.workflowSnapshot.findFirst.mockResolvedValue(
        mockSnapshot,
      );

      const result = await service.restore('test-version-id');

      expect(mockPrismaService.workflowSnapshot.findFirst).toHaveBeenCalledWith(
        {
          where: { versionId: 'test-version-id' },
          include: {
            version: true,
            workflow: true,
          },
        },
      );
      expect(result).toEqual(mockSnapshot.definition);
    });

    it('should throw NotFoundException when snapshot not found for restore', async () => {
      mockPrismaService.workflowSnapshot.findFirst.mockResolvedValue(null);

      await expect(service.restore('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.restore('non-existent-id')).rejects.toThrow(
        'Workflow snapshot for version non-existent-id not found',
      );
    });
  });
});
