import { Test, TestingModule } from '@nestjs/testing'
import { getRepositoryToken } from '@nestjs/typeorm'
import { DataSource, Repository } from 'typeorm'
import { NotFoundException, BadRequestException } from '@nestjs/common'
import { WorkflowVersionService } from './workflow-version.service'
import { WorkflowVersion } from './entities/workflow-version.entity'
import { Workflow } from '../workflow/entities/workflow.entity'
import { WorkflowSnapshot } from '../workflow-snapshot/entities/workflow-snapshot.entity'
import { CreateWorkflowVersionDto } from './dto/create-workflow-version.dto'

describe('WorkflowVersionService', () => {
  let service: WorkflowVersionService
  let workflowVersionRepository: Repository<WorkflowVersion>
  let workflowRepository: Repository<Workflow>
  let workflowSnapshotRepository: Repository<WorkflowSnapshot>
  let dataSource: DataSource

  const mockWorkflowId = 'test-workflow-id'
  const mockVersionId = 'test-version-id'
  const mockUserId = 'test-user-id'
  const mockUserName = 'test-user'

  const mockWorkflow = {
    id: mockWorkflowId,
    name: 'Test Workflow',
    description: 'Test Description',
    currentVersion: 1,
    creatorId: mockUserId,
    creatorName: mockUserName
  } as Workflow

  const mockWorkflowVersion = {
    id: mockVersionId,
    workflowId: mockWorkflowId,
    versionNumber: 1,
    description: 'Version 1',
    creatorId: mockUserId,
    creatorName: mockUserName,
    createdAt: new Date()
  } as WorkflowVersion

  const mockWorkflowSnapshot = {
    id: 'snapshot-id',
    versionId: mockVersionId,
    workflowId: mockWorkflowId,
    definition: { nodes: [], edges: [] },
    createdAt: new Date(),
    version: null as unknown as WorkflowVersion,
    workflow: null
  } as unknown as WorkflowSnapshot

  const mockCreateDto: CreateWorkflowVersionDto = {
    workflowId: mockWorkflowId,
    versionNumber: 1,
    description: 'Test Version',
    creatorId: mockUserId,
    creatorName: mockUserName
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WorkflowVersionService,
        {
          provide: getRepositoryToken(WorkflowVersion),
          useValue: {
            findOne: jest.fn(),
            find: jest.fn(),
            create: jest.fn(),
            save: jest.fn()
          }
        },
        {
          provide: getRepositoryToken(Workflow),
          useValue: {
            findOne: jest.fn(),
            save: jest.fn()
          }
        },
        {
          provide: getRepositoryToken(WorkflowSnapshot),
          useValue: {
            findOne: jest.fn()
          }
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
                save: jest.fn()
              }
            })
          }
        }
      ]
    }).compile()

    service = module.get<WorkflowVersionService>(WorkflowVersionService)
    workflowVersionRepository = module.get<Repository<WorkflowVersion>>(getRepositoryToken(WorkflowVersion))
    workflowRepository = module.get<Repository<Workflow>>(getRepositoryToken(Workflow))
    workflowSnapshotRepository = module.get<Repository<WorkflowSnapshot>>(getRepositoryToken(WorkflowSnapshot))
    dataSource = module.get<DataSource>(DataSource)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('create', () => {
    it('应该成功创建新版本', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(mockWorkflow)

      const queryRunner = dataSource.createQueryRunner()
      queryRunner.manager.findOne = jest.fn()
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(null)
      queryRunner.manager.create = jest.fn().mockReturnValue(mockWorkflowVersion)
      queryRunner.manager.save = jest.fn()
        .mockResolvedValueOnce(mockWorkflowVersion)
        .mockResolvedValueOnce(mockWorkflow)

      const result = await service.create(mockWorkflowId, mockCreateDto)

      expect(workflowRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockWorkflowId }
      })
      expect(queryRunner.manager.create).toHaveBeenCalled()
      expect(queryRunner.commitTransaction).toHaveBeenCalled()
    })

    it('工作流不存在时应该抛出 NotFoundException', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(null)

      await expect(service.create(mockWorkflowId, mockCreateDto)).rejects.toThrow(NotFoundException)
    })

    it('版本号已存在时应该抛出 BadRequestException', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(mockWorkflow)

      const queryRunner = dataSource.createQueryRunner()
      queryRunner.manager.findOne = jest.fn()
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(mockWorkflowVersion)

      await expect(service.create(mockWorkflowId, mockCreateDto)).rejects.toThrow(BadRequestException)
    })
  })

  describe('findByWorkflow', () => {
    it('应该返回工作流的所有版本', async () => {
      const mockVersions = [mockWorkflowVersion]
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(mockWorkflow)
      jest.spyOn(workflowVersionRepository, 'find').mockResolvedValue(mockVersions)

      const result = await service.findByWorkflow(mockWorkflowId)

      expect(result).toEqual(mockVersions)
      expect(workflowVersionRepository.find).toHaveBeenCalledWith({
        where: { workflowId: mockWorkflowId },
        order: { versionNumber: 'DESC' }
      })
    })

    it('工作流不存在时应该抛出 NotFoundException', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(null)

      await expect(service.findByWorkflow(mockWorkflowId)).rejects.toThrow(NotFoundException)
    })
  })

  describe('findOne', () => {
    it('应该返回指定版本', async () => {
      jest.spyOn(workflowVersionRepository, 'findOne').mockResolvedValue(mockWorkflowVersion)

      const result = await service.findOne(mockVersionId)

      expect(result).toEqual(mockWorkflowVersion)
      expect(workflowVersionRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockVersionId },
        relations: ['workflow']
      })
    })

    it('版本不存在时应该抛出 NotFoundException', async () => {
      jest.spyOn(workflowVersionRepository, 'findOne').mockResolvedValue(null)

      await expect(service.findOne(mockVersionId)).rejects.toThrow(NotFoundException)
    })
  })

  describe('findLatest', () => {
    it('应该返回最新版本', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(mockWorkflow)
      jest.spyOn(workflowVersionRepository, 'findOne').mockResolvedValue(mockWorkflowVersion)

      const result = await service.findLatest(mockWorkflowId)

      expect(result).toEqual(mockWorkflowVersion)
      expect(workflowVersionRepository.findOne).toHaveBeenCalledWith({
        where: { workflowId: mockWorkflowId },
        order: { versionNumber: 'DESC' }
      })
    })

    it('工作流不存在时应该抛出 NotFoundException', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(null)

      await expect(service.findLatest(mockWorkflowId)).rejects.toThrow(NotFoundException)
    })

    it('工作流没有任何版本时应该抛出 NotFoundException', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(mockWorkflow)
      jest.spyOn(workflowVersionRepository, 'findOne').mockResolvedValue(null)

      await expect(service.findLatest(mockWorkflowId)).rejects.toThrow(NotFoundException)
    })
  })

  describe('rollback', () => {
    it('应该成功回溯版本并返回快照定义', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(mockWorkflow)
      jest.spyOn(workflowVersionRepository, 'findOne').mockResolvedValue(mockWorkflowVersion)
      jest.spyOn(workflowSnapshotRepository, 'findOne').mockResolvedValue(mockWorkflowSnapshot)

      const queryRunner = dataSource.createQueryRunner()
      queryRunner.manager.save = jest.fn().mockResolvedValue(mockWorkflow)

      const result = await service.rollback(mockWorkflowId, 1)

      expect(result).toEqual(mockWorkflowSnapshot.definition)
      expect(queryRunner.commitTransaction).toHaveBeenCalled()
    })

    it('工作流不存在时应该抛出 NotFoundException', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(null)

      await expect(service.rollback(mockWorkflowId, 1)).rejects.toThrow(NotFoundException)
    })

    it('版本不存在时应该抛出 NotFoundException', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(mockWorkflow)
      jest.spyOn(workflowVersionRepository, 'findOne').mockResolvedValue(null)

      await expect(service.rollback(mockWorkflowId, 999)).rejects.toThrow(NotFoundException)
    })

    it('快照不存在时应该抛出 NotFoundException', async () => {
      jest.spyOn(workflowRepository, 'findOne').mockResolvedValue(mockWorkflow)
      jest.spyOn(workflowVersionRepository, 'findOne').mockResolvedValue(mockWorkflowVersion)
      jest.spyOn(workflowSnapshotRepository, 'findOne').mockResolvedValue(null)

      await expect(service.rollback(mockWorkflowId, 1)).rejects.toThrow(NotFoundException)
    })
  })
})
