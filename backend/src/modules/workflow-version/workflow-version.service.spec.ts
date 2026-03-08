import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { WorkflowVersionService } from './workflow-version.service';
import {
  WorkflowVersion,
  WorkflowVersionStatus,
} from './entities/workflow-version.entity';
import { Workflow, WorkflowStatus } from '../workflow/entities/workflow.entity';
import { WorkflowSnapshot } from '../workflow-snapshot/entities/workflow-snapshot.entity';
import { CreateWorkflowVersionDto } from './dto/create-workflow-version.dto';
import { WorkflowStatusHistoryService } from '../workflow-status-history/workflow-status-history.service';

describe('WorkflowVersionService', () => {
  let service: WorkflowVersionService;
  let workflowVersionRepository: Repository<WorkflowVersion>;
  let workflowRepository: Repository<Workflow>;
  let workflowSnapshotRepository: Repository<WorkflowSnapshot>;
  let dataSource: DataSource;
  let module: TestingModule;

  const mockWorkflowId = 'test-workflow-id';
  const mockVersionId = 'test-version-id';
  const mockUserId = 'test-user-id';
  const mockUserName = 'test-user';

  const mockWorkflow = {
    id: mockWorkflowId,
    name: 'Test Workflow',
    description: 'Test Description',
    currentVersion: 1,
    creatorId: mockUserId,
    creatorName: mockUserName,
  } as Workflow;

  const mockWorkflowVersion = {
    id: mockVersionId,
    workflowId: mockWorkflowId,
    versionNumber: 1,
    description: 'Version 1',
    creatorId: mockUserId,
    creatorName: mockUserName,
    status: WorkflowVersionStatus.DRAFT,
    createdAt: new Date(),
  } as WorkflowVersion;

  const mockWorkflowSnapshot = {
    id: 'snapshot-id',
    versionId: mockVersionId,
    workflowId: mockWorkflowId,
    definition: { nodes: [], edges: [] },
    createdAt: new Date(),
    version: null as unknown as WorkflowVersion,
    workflow: null,
  } as unknown as WorkflowSnapshot;

  const mockCreateDto: CreateWorkflowVersionDto = {
    workflowId: mockWorkflowId,
    versionNumber: 1,
    description: 'Test Version',
    creatorId: mockUserId,
    creatorName: mockUserName,
  };

  beforeEach(async () => {
    module = await Test.createTestingModule({
      providers: [
        WorkflowVersionService,
        {
          provide: getRepositoryToken(WorkflowVersion),
          useValue: {
            findOne: jest.fn(),
            find: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Workflow),
          useValue: {
            findOne: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(WorkflowSnapshot),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: DataSource,
          useValue: {
            createQueryRunner: jest.fn().mockReturnValue({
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
            }),
          },
        },
        {
          provide: WorkflowStatusHistoryService,
          useValue: {
            create: jest.fn(),
            findByWorkflow: jest.fn(),
            findOne: jest.fn(),
            findLatest: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<WorkflowVersionService>(WorkflowVersionService);
    workflowVersionRepository = module.get<Repository<WorkflowVersion>>(
      getRepositoryToken(WorkflowVersion),
    );
    workflowRepository = module.get<Repository<Workflow>>(
      getRepositoryToken(Workflow),
    );
    workflowSnapshotRepository = module.get<Repository<WorkflowSnapshot>>(
      getRepositoryToken(WorkflowSnapshot),
    );
    dataSource = module.get<DataSource>(DataSource);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('应该成功创建新版本', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(mockWorkflow);

      const queryRunner = dataSource.createQueryRunner();
      queryRunner.manager.findOne = jest
        .fn()
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(null);
      queryRunner.manager.create = jest
        .fn()
        .mockReturnValue(mockWorkflowVersion);
      queryRunner.manager.save = jest
        .fn()
        .mockResolvedValueOnce(mockWorkflowVersion)
        .mockResolvedValueOnce(mockWorkflow);

      await service.create(mockWorkflowId, mockCreateDto);

      expect(workflowRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockWorkflowId },
      });
      expect(queryRunner.manager.create).toHaveBeenCalled();
      expect(queryRunner.commitTransaction).toHaveBeenCalled();
    });

    it('工作流不存在时应该抛出 NotFoundException', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(null);

      await expect(
        service.create(mockWorkflowId, mockCreateDto),
      ).rejects.toThrow(NotFoundException);
    });

    it('版本号已存在时应该抛出 BadRequestException', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(mockWorkflow);

      const queryRunner = dataSource.createQueryRunner();
      queryRunner.manager.findOne = jest
        .fn()
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(mockWorkflowVersion);

      await expect(
        service.create(mockWorkflowId, mockCreateDto),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findByWorkflow', () => {
    it('应该返回工作流的所有版本', async () => {
      const mockVersions = [mockWorkflowVersion];
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(mockWorkflow);
      jest
        .spyOn(workflowVersionRepository, 'find')
        .mockResolvedValue(mockVersions);

      const result = await service.findByWorkflow(mockWorkflowId);

      expect(result).toEqual(mockVersions);
      expect(workflowVersionRepository.find).toHaveBeenCalledWith({
        where: { workflowId: mockWorkflowId },
        order: { versionNumber: 'DESC' },
      });
    });

    it('工作流不存在时应该抛出 NotFoundException', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(null);

      await expect(service.findByWorkflow(mockWorkflowId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findOne', () => {
    it('应该返回指定版本', async () => {
      jest
        .spyOn(workflowVersionRepository, 'findOne')
        .mockResolvedValue(mockWorkflowVersion);

      const result = await service.findOne(mockVersionId);

      expect(result).toEqual(mockWorkflowVersion);
      expect(workflowVersionRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockVersionId },
        relations: ['workflow'],
      });
    });

    it('版本不存在时应该抛出 NotFoundException', async () => {
      jest.spyOn(workflowVersionRepository, 'findOne').mockResolvedValue(null);

      await expect(service.findOne(mockVersionId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findLatest', () => {
    it('应该返回最新版本', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(mockWorkflow);
      jest
        .spyOn(workflowVersionRepository, 'findOne')
        .mockResolvedValue(mockWorkflowVersion);

      const result = await service.findLatest(mockWorkflowId);

      expect(result).toEqual(mockWorkflowVersion);
      expect(workflowVersionRepository.findOne).toHaveBeenCalledWith({
        where: { workflowId: mockWorkflowId },
        order: { versionNumber: 'DESC' },
      });
    });

    it('工作流不存在时应该抛出 NotFoundException', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(null);

      await expect(service.findLatest(mockWorkflowId)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('工作流没有任何版本时应该抛出 NotFoundException', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(mockWorkflow);
      jest.spyOn(workflowVersionRepository, 'findOne').mockResolvedValue(null);

      await expect(service.findLatest(mockWorkflowId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('rollback', () => {
    it('应该成功回溯版本并返回快照定义', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(mockWorkflow);
      jest
        .spyOn(workflowVersionRepository, 'findOne')
        .mockResolvedValue(mockWorkflowVersion);
      jest
        .spyOn(workflowSnapshotRepository, 'findOne')
        .mockResolvedValue(mockWorkflowSnapshot);

      const queryRunner = dataSource.createQueryRunner();
      queryRunner.manager.save = jest.fn().mockResolvedValue(mockWorkflow);

      const result = await service.rollback(mockWorkflowId, 1);

      expect(result).toEqual(mockWorkflowSnapshot.definition);
      expect(queryRunner.commitTransaction).toHaveBeenCalled();
    });

    it('工作流不存在时应该抛出 NotFoundException', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(null);

      await expect(service.rollback(mockWorkflowId, 1)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('版本不存在时应该抛出 NotFoundException', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(mockWorkflow);
      jest.spyOn(workflowVersionRepository, 'findOne').mockResolvedValue(null);

      await expect(service.rollback(mockWorkflowId, 999)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('快照不存在时应该抛出 NotFoundException', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(mockWorkflow);
      jest
        .spyOn(workflowVersionRepository, 'findOne')
        .mockResolvedValue(mockWorkflowVersion);
      jest.spyOn(workflowSnapshotRepository, 'findOne').mockResolvedValue(null);

      await expect(service.rollback(mockWorkflowId, 1)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('WorkflowVersion Entity Status', () => {
    it('创建版本时应该默认设置为 DRAFT 状态', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(mockWorkflow);

      const queryRunner = dataSource.createQueryRunner();
      const createdVersion = {
        ...mockWorkflowVersion,
        status: WorkflowVersionStatus.DRAFT,
      };

      queryRunner.manager.findOne = jest
        .fn()
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(null);
      queryRunner.manager.create = jest.fn().mockReturnValue(createdVersion);
      queryRunner.manager.save = jest
        .fn()
        .mockResolvedValueOnce(createdVersion)
        .mockResolvedValueOnce(mockWorkflow);

      const result = await service.create(mockWorkflowId, mockCreateDto);

      expect(result.status).toBe(WorkflowVersionStatus.DRAFT);
      expect(queryRunner.manager.create).toHaveBeenCalledWith(
        WorkflowVersion,
        expect.objectContaining({
          status: WorkflowVersionStatus.DRAFT,
        }),
      );
    });

    it('版本状态应该是枚举值之一', () => {
      expect(Object.values(WorkflowVersionStatus)).toContain(
        WorkflowVersionStatus.DRAFT,
      );
      expect(Object.values(WorkflowVersionStatus)).toContain(
        WorkflowVersionStatus.PUBLISHED,
      );
      expect(Object.values(WorkflowVersionStatus)).toContain(
        WorkflowVersionStatus.HISTORY,
      );
      expect(Object.values(WorkflowVersionStatus)).toHaveLength(3);
    });
  });

  describe('copyVersion', () => {
    it('应该成功复制版本并创建 DRAFT 状态的新版本', async () => {
      const sourceVersionNumber = 1;
      const newVersionNumber = 2;

      const sourceVersion = {
        ...mockWorkflowVersion,
        versionNumber: sourceVersionNumber,
        status: WorkflowVersionStatus.PUBLISHED,
      };

      const newVersion = {
        ...mockWorkflowVersion,
        id: 'new-version-id',
        versionNumber: newVersionNumber,
        description: `从版本 ${sourceVersionNumber} 复制`,
        status: WorkflowVersionStatus.DRAFT,
      };

      const workflowWithStatus = {
        ...mockWorkflow,
        status: WorkflowStatus.PUBLISHED,
      };

      jest
        .spyOn(workflowRepository, 'findOne')
        .mockResolvedValue(workflowWithStatus as Workflow);
      jest
        .spyOn(workflowVersionRepository, 'findOne')
        .mockResolvedValue(sourceVersion as WorkflowVersion);
      jest
        .spyOn(workflowSnapshotRepository, 'findOne')
        .mockResolvedValue(mockWorkflowSnapshot);

      const queryRunner = dataSource.createQueryRunner();
      queryRunner.manager.findOne = jest
        .fn()
        .mockResolvedValueOnce(sourceVersion);
      queryRunner.manager.create = jest
        .fn()
        .mockReturnValueOnce(newVersion)
        .mockReturnValueOnce(mockWorkflowSnapshot);
      queryRunner.manager.save = jest
        .fn()
        .mockResolvedValueOnce(newVersion)
        .mockResolvedValueOnce(mockWorkflowSnapshot)
        .mockResolvedValueOnce({
          ...workflowWithStatus,
          status: WorkflowStatus.DRAFT,
          currentVersion: newVersionNumber,
        });

      const result = await service.copyVersion(
        mockWorkflowId,
        sourceVersionNumber,
      );

      expect(result.status).toBe(WorkflowVersionStatus.DRAFT);
      expect(result.versionNumber).toBe(newVersionNumber);
      expect(result.description).toBe(`从版本 ${sourceVersionNumber} 复制`);
      expect(queryRunner.manager.create).toHaveBeenCalledWith(
        WorkflowVersion,
        expect.objectContaining({
          status: WorkflowVersionStatus.DRAFT,
        }),
      );
      expect(queryRunner.commitTransaction).toHaveBeenCalled();
    });

    it('复制版本时应该将工作流状态设置为 DRAFT', async () => {
      const sourceVersionNumber = 1;
      const publishedWorkflow = {
        ...mockWorkflow,
        status: WorkflowStatus.PUBLISHED,
      };

      jest
        .spyOn(workflowRepository, 'findOne')
        .mockResolvedValue(publishedWorkflow as Workflow);
      jest
        .spyOn(workflowVersionRepository, 'findOne')
        .mockResolvedValue(mockWorkflowVersion as WorkflowVersion);
      jest
        .spyOn(workflowSnapshotRepository, 'findOne')
        .mockResolvedValue(mockWorkflowSnapshot);

      const queryRunner = dataSource.createQueryRunner();
      const newVersion = {
        ...mockWorkflowVersion,
        id: 'new-version-id',
        versionNumber: 2,
        status: WorkflowVersionStatus.DRAFT,
      };

      let savedWorkflowCall: any;
      queryRunner.manager.findOne = jest
        .fn()
        .mockResolvedValue(mockWorkflowVersion);
      queryRunner.manager.create = jest
        .fn()
        .mockReturnValueOnce(newVersion)
        .mockReturnValueOnce(mockWorkflowSnapshot);
      queryRunner.manager.save = jest
        .fn()
        .mockResolvedValueOnce(newVersion)
        .mockResolvedValueOnce(mockWorkflowSnapshot)
        .mockImplementationOnce((entity: any) => {
          savedWorkflowCall = entity;
          return Promise.resolve({
            ...publishedWorkflow,
            status: WorkflowStatus.DRAFT,
          });
        });

      await service.copyVersion(mockWorkflowId, sourceVersionNumber);

      expect(savedWorkflowCall.status).toBe(WorkflowStatus.DRAFT);
    });

    it('工作流不存在时应该抛出 NotFoundException', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(null);

      await expect(service.copyVersion(mockWorkflowId, 1)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('源版本不存在时应该抛出 NotFoundException', async () => {
      jest
        .spyOn(workflowRepository, 'findOne')
        .mockResolvedValue(mockWorkflow as Workflow);
      jest.spyOn(workflowVersionRepository, 'findOne').mockResolvedValue(null);

      await expect(service.copyVersion(mockWorkflowId, 999)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('源版本快照不存在时应该抛出 NotFoundException', async () => {
      jest
        .spyOn(workflowRepository, 'findOne')
        .mockResolvedValue(mockWorkflow as Workflow);
      jest
        .spyOn(workflowVersionRepository, 'findOne')
        .mockResolvedValue(mockWorkflowVersion as WorkflowVersion);
      jest.spyOn(workflowSnapshotRepository, 'findOne').mockResolvedValue(null);

      await expect(service.copyVersion(mockWorkflowId, 1)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('复制版本时发生错误应该回滚事务', async () => {
      jest
        .spyOn(workflowRepository, 'findOne')
        .mockResolvedValue(mockWorkflow as Workflow);
      jest
        .spyOn(workflowVersionRepository, 'findOne')
        .mockResolvedValue(mockWorkflowVersion as WorkflowVersion);
      jest
        .spyOn(workflowSnapshotRepository, 'findOne')
        .mockResolvedValue(mockWorkflowSnapshot);

      const queryRunner = dataSource.createQueryRunner();
      queryRunner.manager.findOne = jest
        .fn()
        .mockResolvedValue(mockWorkflowVersion);
      queryRunner.manager.create = jest
        .fn()
        .mockReturnValue(mockWorkflowVersion);
      queryRunner.manager.save = jest
        .fn()
        .mockRejectedValue(new Error('Database error'));

      await expect(service.copyVersion(mockWorkflowId, 1)).rejects.toThrow(
        'Database error',
      );
      expect(queryRunner.rollbackTransaction).toHaveBeenCalled();
      expect(queryRunner.release).toHaveBeenCalled();
    });
  });

  describe('publishVersion', () => {
    it('应该成功发布新版本', async () => {
      const versionNumber = 1;
      const draftVersion = {
        ...mockWorkflowVersion,
        versionNumber,
        status: WorkflowVersionStatus.DRAFT,
      };

      const publishedWorkflow = {
        ...mockWorkflow,
        status: WorkflowStatus.PUBLISHED,
        currentVersion: versionNumber,
      };

      const queryRunner = dataSource.createQueryRunner();
      queryRunner.manager.findOne = jest
        .fn()
        .mockResolvedValueOnce(mockWorkflow)
        .mockResolvedValueOnce(draftVersion)
        .mockResolvedValueOnce(null);
      queryRunner.manager.save = jest
        .fn()
        .mockResolvedValueOnce(draftVersion)
        .mockResolvedValueOnce(publishedWorkflow);

      const statusHistoryService = module.get<WorkflowStatusHistoryService>(
        WorkflowStatusHistoryService,
      );
      jest.spyOn(statusHistoryService, 'create').mockResolvedValue({} as any);

      const result = await service.publishVersion(
        mockWorkflowId,
        versionNumber,
      );

      expect(result.status).toBe(WorkflowStatus.PUBLISHED);
      expect(result.currentVersion).toBe(versionNumber);
      expect(queryRunner.commitTransaction).toHaveBeenCalled();
      expect(statusHistoryService.create).toHaveBeenCalled();
    });

    it('发布新版本时应将当前发布版本转为历史状态', async () => {
      const versionNumber = 2;
      const currentPublishedVersion = {
        ...mockWorkflowVersion,
        id: 'published-version-id',
        versionNumber: 1,
        status: WorkflowVersionStatus.PUBLISHED,
      };

      const newVersion = {
        ...mockWorkflowVersion,
        id: 'new-version-id',
        versionNumber,
        status: WorkflowVersionStatus.DRAFT,
      };

      const queryRunner = dataSource.createQueryRunner();
      queryRunner.manager.findOne = jest
        .fn()
        .mockResolvedValueOnce(mockWorkflow)
        .mockResolvedValueOnce(newVersion)
        .mockResolvedValueOnce(currentPublishedVersion);

      let savedCurrentPublished: any;
      let savedNewVersion: any;
      queryRunner.manager.save = jest
        .fn()
        .mockImplementationOnce((entity: any) => {
          savedCurrentPublished = entity;
          return Promise.resolve({
            ...currentPublishedVersion,
            status: WorkflowVersionStatus.HISTORY,
          });
        })
        .mockImplementationOnce((entity: any) => {
          savedNewVersion = entity;
          return Promise.resolve({
            ...newVersion,
            status: WorkflowVersionStatus.PUBLISHED,
          });
        })
        .mockResolvedValueOnce({
          ...mockWorkflow,
          status: WorkflowStatus.PUBLISHED,
          currentVersion: versionNumber,
        });

      await service.publishVersion(mockWorkflowId, versionNumber);

      expect(savedCurrentPublished.status).toBe(WorkflowVersionStatus.HISTORY);
      expect(savedNewVersion.status).toBe(WorkflowVersionStatus.PUBLISHED);
    });

    it('重发布历史版本时应将当前发布版本转为历史状态', async () => {
      const versionNumber = 1;
      const historyVersion = {
        ...mockWorkflowVersion,
        versionNumber,
        status: WorkflowVersionStatus.HISTORY,
      };

      const currentPublishedVersion = {
        ...mockWorkflowVersion,
        id: 'published-version-id',
        versionNumber: 2,
        status: WorkflowVersionStatus.PUBLISHED,
      };

      const queryRunner = dataSource.createQueryRunner();
      queryRunner.manager.findOne = jest
        .fn()
        .mockResolvedValueOnce(mockWorkflow)
        .mockResolvedValueOnce(historyVersion)
        .mockResolvedValueOnce(currentPublishedVersion);

      let savedHistoryVersion: any;
      queryRunner.manager.save = jest
        .fn()
        .mockImplementationOnce((_entity: any) => {
          return Promise.resolve({
            ...currentPublishedVersion,
            status: WorkflowVersionStatus.HISTORY,
          });
        })
        .mockImplementationOnce((entity: any) => {
          savedHistoryVersion = entity;
          return Promise.resolve({
            ...historyVersion,
            status: WorkflowVersionStatus.PUBLISHED,
          });
        })
        .mockResolvedValueOnce({
          ...mockWorkflow,
          status: WorkflowStatus.PUBLISHED,
          currentVersion: versionNumber,
        });

      await service.publishVersion(mockWorkflowId, versionNumber);

      expect(savedHistoryVersion.status).toBe(WorkflowVersionStatus.PUBLISHED);
    });

    it('尝试发布已处于发布状态的版本时应抛出 BadRequestException', async () => {
      const versionNumber = 1;
      const publishedVersion = {
        ...mockWorkflowVersion,
        versionNumber,
        status: WorkflowVersionStatus.PUBLISHED,
      };

      const queryRunner = dataSource.createQueryRunner();
      queryRunner.manager.findOne = jest
        .fn()
        .mockResolvedValueOnce(mockWorkflow)
        .mockResolvedValueOnce(publishedVersion);

      await expect(
        service.publishVersion(mockWorkflowId, versionNumber),
      ).rejects.toThrow(BadRequestException);
    });

    it('工作流不存在时应抛出 NotFoundException', async () => {
      const queryRunner = dataSource.createQueryRunner();
      queryRunner.manager.findOne = jest.fn().mockResolvedValueOnce(null);

      await expect(service.publishVersion(mockWorkflowId, 1)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.publishVersion(mockWorkflowId, 1)).rejects.toThrow(
        `工作流 ${mockWorkflowId} 不存在`,
      );
    });

    it('版本不存在时应抛出 NotFoundException', async () => {
      const queryRunner = dataSource.createQueryRunner();
      queryRunner.manager.findOne = jest
        .fn()
        .mockResolvedValueOnce(mockWorkflow)
        .mockResolvedValueOnce(null);

      await expect(service.publishVersion(mockWorkflowId, 999)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('发布版本时发生错误应回滚事务', async () => {
      const versionNumber = 1;
      const draftVersion = {
        ...mockWorkflowVersion,
        versionNumber,
        status: WorkflowVersionStatus.DRAFT,
      };

      const queryRunner = dataSource.createQueryRunner();
      queryRunner.manager.findOne = jest
        .fn()
        .mockResolvedValueOnce(mockWorkflow)
        .mockResolvedValueOnce(draftVersion)
        .mockResolvedValueOnce(null);
      queryRunner.manager.save = jest
        .fn()
        .mockRejectedValue(new Error('Database error'));

      await expect(
        service.publishVersion(mockWorkflowId, versionNumber),
      ).rejects.toThrow('Database error');
      expect(queryRunner.rollbackTransaction).toHaveBeenCalled();
      expect(queryRunner.release).toHaveBeenCalled();
    });
  });
});
