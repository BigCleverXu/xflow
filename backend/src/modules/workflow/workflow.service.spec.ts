import { Test, TestingModule } from '@nestjs/testing'
import { getRepositoryToken } from '@nestjs/typeorm'
import { Repository, DataSource, QueryRunner } from 'typeorm'
import { NotFoundException } from '@nestjs/common'
import { WorkflowService } from './workflow.service'
import { Workflow, WorkflowStatus } from './entities/workflow.entity'
import { WorkflowVersion } from '../workflow-version/entities/workflow-version.entity'
import { WorkflowSnapshot } from '../workflow-snapshot/entities/workflow-snapshot.entity'
import { CreateWorkflowDto } from './dto/create-workflow.dto'
import { UpdateWorkflowDto } from './dto/update-workflow.dto'

describe('WorkflowService', () => {
  let service: WorkflowService
  let repository: Repository<Workflow>
  let versionRepository: Repository<WorkflowVersion>
  let snapshotRepository: Repository<WorkflowSnapshot>
  let dataSource: DataSource

  const mockWorkflow = {
    id: 'test-uuid-1234',
    name: 'Test Workflow',
    description: 'Test Description',
    status: WorkflowStatus.DRAFT,
    currentVersion: 1,
    creatorId: 'user-uuid-1234',
    creatorName: 'Test User',
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
    updatedAt: new Date('2024-01-01T00:00:00.000Z'),
    deletedAt: null
  } as unknown as Workflow

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findAndCount: jest.fn()
  }

  const mockVersionRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn()
  }

  const mockSnapshotRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn()
  }

  const mockQueryRunner = {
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
  }

  const mockDataSource = {
    createQueryRunner: jest.fn().mockReturnValue(mockQueryRunner)
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WorkflowService,
        {
          provide: getRepositoryToken(Workflow),
          useValue: mockRepository
        },
        {
          provide: getRepositoryToken(WorkflowVersion),
          useValue: mockVersionRepository
        },
        {
          provide: getRepositoryToken(WorkflowSnapshot),
          useValue: mockSnapshotRepository
        },
        {
          provide: DataSource,
          useValue: mockDataSource
        }
      ]
    }).compile()

    service = module.get<WorkflowService>(WorkflowService)
    repository = module.get<Repository<Workflow>>(getRepositoryToken(Workflow))
    versionRepository = module.get<Repository<WorkflowVersion>>(getRepositoryToken(WorkflowVersion))
    snapshotRepository = module.get<Repository<WorkflowSnapshot>>(getRepositoryToken(WorkflowSnapshot))
    dataSource = module.get<DataSource>(DataSource)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('should be defined', () => {
    expect(service).toBeDefined()
  })

  describe('create', () => {
    it('should create a workflow with default status and version', async () => {
      const createDto: CreateWorkflowDto = {
        name: 'New Workflow',
        description: 'New Description',
        creatorId: 'user-uuid-1234',
        creatorName: 'Test User'
      }

      mockRepository.create.mockReturnValue({
        ...createDto,
        status: WorkflowStatus.DRAFT,
        currentVersion: 1
      })
      mockRepository.save.mockResolvedValue({
        id: 'new-uuid-1234',
        ...createDto,
        status: WorkflowStatus.DRAFT,
        currentVersion: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: undefined
      } as unknown as Workflow)

      const result = await service.create(createDto)

      expect(mockRepository.create).toHaveBeenCalledWith({
        ...createDto,
        status: WorkflowStatus.DRAFT,
        currentVersion: 1
      })
      expect(mockRepository.save).toHaveBeenCalled()
      expect(result.status).toBe(WorkflowStatus.DRAFT)
      expect(result.currentVersion).toBe(1)
    })
  })

  describe('findAll', () => {
    it('should return paginated workflows', async () => {
      const workflows = [mockWorkflow]
      mockRepository.findAndCount.mockResolvedValue([workflows, 1])

      const result = await service.findAll({ page: 1, limit: 10 })

      expect(mockRepository.findAndCount).toHaveBeenCalledWith({
        where: {},
        skip: 0,
        take: 10,
        order: { createdAt: 'DESC' }
      })
      expect(result.items).toHaveLength(1)
      expect(result.total).toBe(1)
      expect(result.page).toBe(1)
      expect(result.limit).toBe(10)
      expect(result.totalPages).toBe(1)
    })

    it('should filter by status', async () => {
      mockRepository.findAndCount.mockResolvedValue([[mockWorkflow], 1])

      await service.findAll({ page: 1, limit: 10, status: WorkflowStatus.DRAFT })

      expect(mockRepository.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { status: WorkflowStatus.DRAFT }
        })
      )
    })

    it('should filter by creatorId', async () => {
      mockRepository.findAndCount.mockResolvedValue([[mockWorkflow], 1])

      await service.findAll({ page: 1, limit: 10, creatorId: 'user-uuid-1234' })

      expect(mockRepository.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { creatorId: 'user-uuid-1234' }
        })
      )
    })
  })

  describe('findOne', () => {
    it('should return a workflow by id', async () => {
      mockRepository.findOne.mockResolvedValue(mockWorkflow)

      const result = await service.findOne('test-uuid-1234')

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'test-uuid-1234' }
      })
      expect(result).toEqual(mockWorkflow)
    })

    it('should throw NotFoundException if workflow not found', async () => {
      mockRepository.findOne.mockResolvedValue(null)

      await expect(service.findOne('non-existent-id')).rejects.toThrow(NotFoundException)
    })
  })

  describe('update', () => {
    it('should update a workflow', async () => {
      const updateDto: UpdateWorkflowDto = { name: 'Updated Workflow' }
      const updatedWorkflow = { ...mockWorkflow, ...updateDto }

      mockRepository.findOne.mockResolvedValue(mockWorkflow)
      mockRepository.save.mockResolvedValue(updatedWorkflow)

      const result = await service.update('test-uuid-1234', updateDto)

      expect(mockRepository.findOne).toHaveBeenCalled()
      expect(mockRepository.save).toHaveBeenCalled()
      expect(result.name).toBe('Updated Workflow')
    })

    it('should throw NotFoundException if workflow not found', async () => {
      mockRepository.findOne.mockResolvedValue(null)

      await expect(
        service.update('non-existent-id', { name: 'Updated' })
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe('remove', () => {
    it('should soft delete a workflow', async () => {
      mockRepository.findOne.mockResolvedValue(mockWorkflow)
      mockRepository.save.mockResolvedValue({
        ...mockWorkflow,
        deletedAt: new Date()
      })

      await service.remove('test-uuid-1234')

      expect(mockRepository.findOne).toHaveBeenCalled()
      expect(mockRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          deletedAt: expect.any(Date)
        })
      )
    })

    it('should throw NotFoundException if workflow not found', async () => {
      mockRepository.findOne.mockResolvedValue(null)

      await expect(service.remove('non-existent-id')).rejects.toThrow(NotFoundException)
    })
  })

  describe('findByStatus', () => {
    it('should return workflows by status', async () => {
      const workflows = [mockWorkflow]
      mockRepository.find.mockResolvedValue(workflows)

      const result = await service.findByStatus(WorkflowStatus.DRAFT)

      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { status: WorkflowStatus.DRAFT },
        order: { createdAt: 'DESC' }
      })
      expect(result).toEqual(workflows)
    })
  })

  describe('publish', () => {
    it('should publish a workflow and create version with snapshot', async () => {
      const draftSnapshot = {
        id: 'draft-snapshot-id',
        workflowId: 'test-uuid-1234',
        versionId: null,
        definition: { nodes: [], edges: [] }
      }

      const newVersion = {
        id: 'new-version-id',
        workflowId: 'test-uuid-1234',
        versionNumber: 2,
        description: '版本 2',
        creatorId: 'user-id',
        creatorName: 'User Name'
      }

      mockRepository.findOne.mockResolvedValue(mockWorkflow)
      mockQueryRunner.manager.findOne
        .mockResolvedValueOnce({ versionNumber: 1 })
        .mockResolvedValueOnce(draftSnapshot)
      mockQueryRunner.manager.create
        .mockReturnValueOnce(newVersion)
        .mockReturnValueOnce({ versionId: newVersion.id, workflowId: 'test-uuid-1234', definition: draftSnapshot.definition })
      mockQueryRunner.manager.save.mockResolvedValue(newVersion)

      const result = await service.publish('test-uuid-1234', 'user-id', 'User Name')

      expect(mockQueryRunner.startTransaction).toHaveBeenCalled()
      expect(mockQueryRunner.manager.findOne).toHaveBeenCalled()
      expect(mockQueryRunner.manager.create).toHaveBeenCalled()
      expect(mockQueryRunner.commitTransaction).toHaveBeenCalled()
      expect(mockQueryRunner.release).toHaveBeenCalled()
      expect(result.status).toBe(WorkflowStatus.PUBLISHED)
      expect(result.currentVersion).toBe(2)
    })

    it('should create first version when no previous versions exist', async () => {
      const draftSnapshot = {
        id: 'draft-snapshot-id',
        workflowId: 'test-uuid-1234',
        versionId: null,
        definition: { nodes: [], edges: [] }
      }

      const newVersion = {
        id: 'new-version-id',
        workflowId: 'test-uuid-1234',
        versionNumber: 1,
        description: '版本 1',
        creatorId: 'user-id',
        creatorName: 'User Name'
      }

      mockRepository.findOne.mockResolvedValue(mockWorkflow)
      mockQueryRunner.manager.findOne
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(draftSnapshot)
      mockQueryRunner.manager.create
        .mockReturnValueOnce(newVersion)
        .mockReturnValueOnce({ versionId: newVersion.id, workflowId: 'test-uuid-1234', definition: draftSnapshot.definition })
      mockQueryRunner.manager.save.mockResolvedValue(newVersion)

      const result = await service.publish('test-uuid-1234', 'user-id', 'User Name')

      expect(result.currentVersion).toBe(1)
    })

    it('should rollback transaction on error', async () => {
      mockRepository.findOne.mockResolvedValue(mockWorkflow)
      mockQueryRunner.manager.findOne.mockRejectedValue(new Error('Database error'))

      await expect(
        service.publish('test-uuid-1234', 'user-id', 'User Name')
      ).rejects.toThrow('Database error')

      expect(mockQueryRunner.rollbackTransaction).toHaveBeenCalled()
      expect(mockQueryRunner.release).toHaveBeenCalled()
    })

    it('should throw NotFoundException if workflow not found', async () => {
      mockRepository.findOne.mockResolvedValue(null)

      await expect(
        service.publish('non-existent-id', 'user-id', 'User Name')
      ).rejects.toThrow(NotFoundException)
    })
  })
})
