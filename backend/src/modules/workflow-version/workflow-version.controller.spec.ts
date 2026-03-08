import { Test, TestingModule } from '@nestjs/testing';
import { WorkflowVersionController } from './workflow-version.controller';
import { WorkflowVersionService } from './workflow-version.service';
import {
  WorkflowVersion,
  WorkflowVersionStatus,
} from './entities/workflow-version.entity';
import {
  Workflow,
  WorkflowStatus,
  CurrentVersionStatus,
} from '../workflow/entities/workflow.entity';
import { CreateWorkflowVersionDto } from './dto/create-workflow-version.dto';

describe('WorkflowVersionController', () => {
  let controller: WorkflowVersionController;
  let service: WorkflowVersionService;

  const mockWorkflowId = 'test-workflow-id';
  const mockVersionId = 'test-version-id';
  const mockUserId = 'test-user-id';
  const mockUserName = 'test-user';

  const mockWorkflowVersion = {
    id: mockVersionId,
    workflowId: mockWorkflowId,
    versionNumber: 1,
    description: 'Version 1',
    creatorId: mockUserId,
    creatorName: mockUserName,
    status: WorkflowVersionStatus.DRAFT,
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
    workflow: null,
  } as unknown as WorkflowVersion;

  const mockWorkflow = {
    id: mockWorkflowId,
    instanceId: 'wf_test_instance',
    name: 'Test Workflow',
    description: 'Test Description',
    status: WorkflowStatus.DRAFT,
    currentVersion: 1,
    currentVersionStatus: CurrentVersionStatus.DRAFT,
    latestPublishedVersion: null,
    latestPublishedAt: null,
    creatorId: mockUserId,
    creatorName: mockUserName,
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
    updatedAt: new Date('2024-01-01T00:00:00.000Z'),
    deletedAt: null,
  } as unknown as Workflow;

  const mockCreateDto: CreateWorkflowVersionDto = {
    workflowId: mockWorkflowId,
    versionNumber: 1,
    description: 'Test Version',
    creatorId: mockUserId,
    creatorName: mockUserName,
  };

  const mockService = {
    create: jest.fn(),
    findByWorkflow: jest.fn(),
    findOne: jest.fn(),
    findLatest: jest.fn(),
    findPublished: jest.fn(),
    rollback: jest.fn(),
    copyVersion: jest.fn(),
    publishVersion: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WorkflowVersionController],
      providers: [
        {
          provide: WorkflowVersionService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<WorkflowVersionController>(
      WorkflowVersionController,
    );
    service = module.get<WorkflowVersionService>(WorkflowVersionService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('应该成功创建新版本', async () => {
      mockService.create.mockResolvedValue(mockWorkflowVersion);

      const result = await controller.create(mockWorkflowId, mockCreateDto);

      expect(result).toEqual(mockWorkflowVersion);
      expect(service.create).toHaveBeenCalledWith(
        mockWorkflowId,
        mockCreateDto,
      );
    });

    it('创建版本时应该传递正确的参数', async () => {
      mockService.create.mockResolvedValue(mockWorkflowVersion);

      await controller.create(mockWorkflowId, mockCreateDto);

      expect(service.create).toHaveBeenCalledTimes(1);
      expect(service.create).toHaveBeenCalledWith(
        mockWorkflowId,
        expect.objectContaining({
          workflowId: mockCreateDto.workflowId,
          versionNumber: mockCreateDto.versionNumber,
          description: mockCreateDto.description,
          creatorId: mockCreateDto.creatorId,
          creatorName: mockCreateDto.creatorName,
        }),
      );
    });
  });

  describe('findByWorkflow', () => {
    it('应该返回工作流的所有版本', async () => {
      const mockVersions = [mockWorkflowVersion];
      mockService.findByWorkflow.mockResolvedValue(mockVersions);

      const result = await controller.findByWorkflow(mockWorkflowId);

      expect(result).toEqual(mockVersions);
      expect(service.findByWorkflow).toHaveBeenCalledWith(mockWorkflowId);
    });

    it('应该返回空数组当工作流没有版本时', async () => {
      mockService.findByWorkflow.mockResolvedValue([]);

      const result = await controller.findByWorkflow(mockWorkflowId);

      expect(result).toEqual([]);
      expect(service.findByWorkflow).toHaveBeenCalledWith(mockWorkflowId);
    });

    it('应该返回多个版本按版本号降序排列', async () => {
      const mockVersions = [
        { ...mockWorkflowVersion, versionNumber: 3 },
        { ...mockWorkflowVersion, versionNumber: 2 },
        { ...mockWorkflowVersion, versionNumber: 1 },
      ];
      mockService.findByWorkflow.mockResolvedValue(mockVersions);

      const result = await controller.findByWorkflow(mockWorkflowId);

      expect(result).toHaveLength(3);
      expect(result[0].versionNumber).toBe(3);
      expect(result[1].versionNumber).toBe(2);
      expect(result[2].versionNumber).toBe(1);
    });
  });

  describe('findOne', () => {
    it('应该返回指定版本', async () => {
      mockService.findOne.mockResolvedValue(mockWorkflowVersion);

      const result = await controller.findOne(mockVersionId);

      expect(result).toEqual(mockWorkflowVersion);
      expect(service.findOne).toHaveBeenCalledWith(mockVersionId);
    });

    it('查询版本时应该传递正确的版本ID', async () => {
      mockService.findOne.mockResolvedValue(mockWorkflowVersion);

      await controller.findOne(mockVersionId);

      expect(service.findOne).toHaveBeenCalledTimes(1);
      expect(service.findOne).toHaveBeenCalledWith(mockVersionId);
    });
  });

  describe('findLatest', () => {
    it('应该返回最新版本', async () => {
      const latestVersion = {
        ...mockWorkflowVersion,
        versionNumber: 5,
      };
      mockService.findLatest.mockResolvedValue(latestVersion);

      const result = await controller.findLatest(mockWorkflowId);

      expect(result).toEqual(latestVersion);
      expect(service.findLatest).toHaveBeenCalledWith(mockWorkflowId);
    });

    it('查询最新版本时应该传递正确的工作流ID', async () => {
      mockService.findLatest.mockResolvedValue(mockWorkflowVersion);

      await controller.findLatest(mockWorkflowId);

      expect(service.findLatest).toHaveBeenCalledTimes(1);
      expect(service.findLatest).toHaveBeenCalledWith(mockWorkflowId);
    });
  });

  describe('findPublished', () => {
    it('应该返回已发布版本', async () => {
      const publishedVersion = {
        ...mockWorkflowVersion,
        status: WorkflowVersionStatus.PUBLISHED,
      };
      mockService.findPublished.mockResolvedValue(publishedVersion);

      const result = await controller.findPublished(mockWorkflowId);

      expect(result).toEqual(publishedVersion);
      expect(service.findPublished).toHaveBeenCalledWith(mockWorkflowId);
    });

    it('当没有已发布版本时应该返回null', async () => {
      mockService.findPublished.mockResolvedValue(null);

      const result = await controller.findPublished(mockWorkflowId);

      expect(result).toBeNull();
      expect(service.findPublished).toHaveBeenCalledWith(mockWorkflowId);
    });

    it('查询已发布版本时应该传递正确的工作流ID', async () => {
      mockService.findPublished.mockResolvedValue(mockWorkflowVersion);

      await controller.findPublished(mockWorkflowId);

      expect(service.findPublished).toHaveBeenCalledTimes(1);
      expect(service.findPublished).toHaveBeenCalledWith(mockWorkflowId);
    });
  });

  describe('rollback', () => {
    it('应该成功回溯版本', async () => {
      const mockSnapshotDefinition = {
        nodes: [
          { id: 'node-1', type: 'start-node' },
          { id: 'node-2', type: 'end-node' },
        ],
        edges: [],
      };
      mockService.rollback.mockResolvedValue(mockSnapshotDefinition);

      const result = await controller.rollback(mockWorkflowId, 1);

      expect(result).toEqual(mockSnapshotDefinition);
      expect(service.rollback).toHaveBeenCalledWith(mockWorkflowId, 1);
    });

    it('回溯版本时应该传递正确的参数', async () => {
      const mockSnapshotDefinition = { nodes: [], edges: [] };
      mockService.rollback.mockResolvedValue(mockSnapshotDefinition);

      await controller.rollback(mockWorkflowId, 2);

      expect(service.rollback).toHaveBeenCalledTimes(1);
      expect(service.rollback).toHaveBeenCalledWith(mockWorkflowId, 2);
    });

    it('应该正确处理版本号参数转换', async () => {
      const mockSnapshotDefinition = { nodes: [], edges: [] };
      mockService.rollback.mockResolvedValue(mockSnapshotDefinition);

      const versionNumber = 5;
      await controller.rollback(mockWorkflowId, versionNumber);

      expect(service.rollback).toHaveBeenCalledWith(
        mockWorkflowId,
        versionNumber,
      );
    });
  });

  describe('copy', () => {
    it('应该成功复制版本', async () => {
      const copiedVersion = {
        ...mockWorkflowVersion,
        id: 'new-version-id',
        versionNumber: 2,
        description: '从版本 1 复制',
        status: WorkflowVersionStatus.DRAFT,
      };
      mockService.copyVersion.mockResolvedValue(copiedVersion);

      const result = await controller.copy(mockWorkflowId, 1);

      expect(result).toEqual(copiedVersion);
      expect(service.copyVersion).toHaveBeenCalledWith(mockWorkflowId, 1);
    });

    it('复制版本时应该传递正确的参数', async () => {
      const copiedVersion = {
        ...mockWorkflowVersion,
        id: 'new-version-id',
        versionNumber: 2,
      };
      mockService.copyVersion.mockResolvedValue(copiedVersion);

      await controller.copy(mockWorkflowId, 1);

      expect(service.copyVersion).toHaveBeenCalledTimes(1);
      expect(service.copyVersion).toHaveBeenCalledWith(mockWorkflowId, 1);
    });

    it('复制的版本应该具有DRAFT状态', async () => {
      const copiedVersion = {
        ...mockWorkflowVersion,
        id: 'new-version-id',
        versionNumber: 2,
        status: WorkflowVersionStatus.DRAFT,
      };
      mockService.copyVersion.mockResolvedValue(copiedVersion);

      const result = await controller.copy(mockWorkflowId, 1);

      expect(result.status).toBe(WorkflowVersionStatus.DRAFT);
    });
  });

  describe('publish', () => {
    it('应该成功发布版本', async () => {
      const publishedWorkflow = {
        ...mockWorkflow,
        status: WorkflowStatus.PUBLISHED,
        currentVersion: 1,
      };
      mockService.publishVersion.mockResolvedValue(publishedWorkflow);

      const result = await controller.publish(mockWorkflowId, 1);

      expect(result).toEqual(publishedWorkflow);
      expect(service.publishVersion).toHaveBeenCalledWith(mockWorkflowId, 1);
    });

    it('发布版本时应该传递正确的参数', async () => {
      const publishedWorkflow = {
        ...mockWorkflow,
        status: WorkflowStatus.PUBLISHED,
      };
      mockService.publishVersion.mockResolvedValue(publishedWorkflow);

      await controller.publish(mockWorkflowId, 2);

      expect(service.publishVersion).toHaveBeenCalledTimes(1);
      expect(service.publishVersion).toHaveBeenCalledWith(mockWorkflowId, 2);
    });

    it('发布后工作流状态应该是PUBLISHED', async () => {
      const publishedWorkflow = {
        ...mockWorkflow,
        status: WorkflowStatus.PUBLISHED,
        currentVersion: 1,
      };
      mockService.publishVersion.mockResolvedValue(publishedWorkflow);

      const result = await controller.publish(mockWorkflowId, 1);

      expect(result.status).toBe(WorkflowStatus.PUBLISHED);
    });

    it('发布后应该更新工作流的当前版本号', async () => {
      const publishedWorkflow = {
        ...mockWorkflow,
        status: WorkflowStatus.PUBLISHED,
        currentVersion: 3,
      };
      mockService.publishVersion.mockResolvedValue(publishedWorkflow);

      const result = await controller.publish(mockWorkflowId, 3);

      expect(result.currentVersion).toBe(3);
    });
  });
});
