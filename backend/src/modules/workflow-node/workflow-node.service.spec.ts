import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { WorkflowNodeService } from './workflow-node.service';
import { WorkflowNode } from './entities/workflow-node.entity';
import { CreateWorkflowNodeDto } from './dto/create-workflow-node.dto';
import { UpdateWorkflowNodeDto } from './dto/update-workflow-node.dto';

describe('WorkflowNodeService', () => {
  let service: WorkflowNodeService;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
    delete: jest.fn(),
  };

  const mockVersionId = 'version-uuid-1234';
  const mockNodeId = 'node-uuid-1234';

  const mockCreateDto: CreateWorkflowNodeDto = {
    versionId: mockVersionId,
    nodeType: 'start',
    nodeName: '开始节点',
    nodeConfig: { key: 'value' },
    nodeOrder: 1,
    positionX: 100,
    positionY: 200,
  };

  const mockUpdateDto: UpdateWorkflowNodeDto = {
    nodeName: '更新后的节点',
    nodeOrder: 2,
  };

  const mockNode: WorkflowNode = {
    id: mockNodeId,
    versionId: mockVersionId,
    nodeType: 'start',
    nodeName: '开始节点',
    nodeConfig: { key: 'value' },
    nodeOrder: 1,
    positionX: 100,
    positionY: 200,
    createdAt: new Date(),
    version: null as any,
  } as WorkflowNode;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WorkflowNodeService,
        {
          provide: getRepositoryToken(WorkflowNode),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<WorkflowNodeService>(WorkflowNodeService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a workflow node successfully', async () => {
      mockRepository.create.mockReturnValue(mockNode);
      mockRepository.save.mockResolvedValue(mockNode);

      const result = await service.create(mockVersionId, mockCreateDto);

      expect(mockRepository.create).toHaveBeenCalledWith({
        ...mockCreateDto,
        versionId: mockVersionId,
      });
      expect(mockRepository.save).toHaveBeenCalledWith(mockNode);
      expect(result).toEqual(mockNode);
    });
  });

  describe('createBatch', () => {
    it('should create multiple workflow nodes successfully', async () => {
      const nodes = [mockCreateDto, { ...mockCreateDto, nodeName: '节点2' }];
      const mockNodes = [mockNode, { ...mockNode, id: 'node-uuid-5678' }];

      mockRepository.create.mockImplementation((dto) => dto);
      mockRepository.save.mockResolvedValue(mockNodes);

      const result = await service.createBatch(mockVersionId, nodes);

      expect(mockRepository.create).toHaveBeenCalledTimes(2);
      expect(mockRepository.save).toHaveBeenCalled();
      expect(result).toEqual(mockNodes);
    });
  });

  describe('findByVersion', () => {
    it('should return all nodes for a version', async () => {
      const mockNodes = [mockNode];
      mockRepository.find.mockResolvedValue(mockNodes);

      const result = await service.findByVersion(mockVersionId);

      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { versionId: mockVersionId },
        order: { nodeOrder: 'ASC' },
      });
      expect(result).toEqual(mockNodes);
    });

    it('should return empty array when no nodes found', async () => {
      mockRepository.find.mockResolvedValue([]);

      const result = await service.findByVersion(mockVersionId);

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a node by id', async () => {
      mockRepository.findOne.mockResolvedValue(mockNode);

      const result = await service.findOne(mockNodeId);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockNodeId },
      });
      expect(result).toEqual(mockNode);
    });

    it('should throw NotFoundException when node not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(mockNodeId)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.findOne(mockNodeId)).rejects.toThrow(
        `WorkflowNode with id "${mockNodeId}" not found`,
      );
    });
  });

  describe('update', () => {
    it('should update a node successfully', async () => {
      const updatedNode = { ...mockNode, ...mockUpdateDto };
      mockRepository.findOne.mockResolvedValue(mockNode);
      mockRepository.save.mockResolvedValue(updatedNode);

      const result = await service.update(mockNodeId, mockUpdateDto);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockNodeId },
      });
      expect(mockRepository.save).toHaveBeenCalled();
      expect(result.nodeName).toBe('更新后的节点');
      expect(result.nodeOrder).toBe(2);
    });

    it('should throw NotFoundException when updating non-existent node', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.update(mockNodeId, mockUpdateDto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should remove a node successfully', async () => {
      mockRepository.findOne.mockResolvedValue(mockNode);
      mockRepository.remove.mockResolvedValue(mockNode);

      await service.remove(mockNodeId);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockNodeId },
      });
      expect(mockRepository.remove).toHaveBeenCalledWith(mockNode);
    });

    it('should throw NotFoundException when removing non-existent node', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.remove(mockNodeId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('removeByVersion', () => {
    it('should delete all nodes for a version', async () => {
      mockRepository.delete.mockResolvedValue({ affected: 2 });

      await service.removeByVersion(mockVersionId);

      expect(mockRepository.delete).toHaveBeenCalledWith({
        versionId: mockVersionId,
      });
    });
  });
});
