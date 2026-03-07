import { Test, TestingModule } from '@nestjs/testing'
import { getRepositoryToken } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { NotFoundException } from '@nestjs/common'
import { WorkflowService } from './workflow.service'
import { Workflow, WorkflowStatus } from './entities/workflow.entity'
import { CreateWorkflowDto } from './dto/create-workflow.dto'
import { UpdateWorkflowDto } from './dto/update-workflow.dto'

describe('WorkflowService', () => {
  let service: WorkflowService
  let repository: Repository<Workflow>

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

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WorkflowService,
        {
          provide: getRepositoryToken(Workflow),
          useValue: mockRepository
        }
      ]
    }).compile()

    service = module.get<WorkflowService>(WorkflowService)
    repository = module.get<Repository<Workflow>>(getRepositoryToken(Workflow))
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
    it('should publish a workflow', async () => {
      mockRepository.findOne.mockResolvedValue(mockWorkflow)
      mockRepository.save.mockResolvedValue({
        ...mockWorkflow,
        status: WorkflowStatus.PUBLISHED
      })

      const result = await service.publish('test-uuid-1234', 'user-id', 'User Name')

      expect(mockRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          status: WorkflowStatus.PUBLISHED
        })
      )
      expect(result.status).toBe(WorkflowStatus.PUBLISHED)
    })

    it('should return workflow if already published', async () => {
      const publishedWorkflow = {
        ...mockWorkflow,
        status: WorkflowStatus.PUBLISHED
      }
      mockRepository.findOne.mockResolvedValue(publishedWorkflow)

      const result = await service.publish('test-uuid-1234', 'user-id', 'User Name')

      expect(mockRepository.save).not.toHaveBeenCalled()
      expect(result.status).toBe(WorkflowStatus.PUBLISHED)
    })

    it('should throw NotFoundException if workflow not found', async () => {
      mockRepository.findOne.mockResolvedValue(null)

      await expect(
        service.publish('non-existent-id', 'user-id', 'User Name')
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe('archive', () => {
    it('should archive a workflow', async () => {
      mockRepository.findOne.mockResolvedValue(mockWorkflow)
      mockRepository.save.mockResolvedValue({
        ...mockWorkflow,
        status: WorkflowStatus.ARCHIVED
      })

      const result = await service.archive('test-uuid-1234', 'user-id', 'User Name')

      expect(mockRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          status: WorkflowStatus.ARCHIVED
        })
      )
      expect(result.status).toBe(WorkflowStatus.ARCHIVED)
    })

    it('should return workflow if already archived', async () => {
      const archivedWorkflow = {
        ...mockWorkflow,
        status: WorkflowStatus.ARCHIVED
      }
      mockRepository.findOne.mockResolvedValue(archivedWorkflow)

      const result = await service.archive('test-uuid-1234', 'user-id', 'User Name')

      expect(mockRepository.save).not.toHaveBeenCalled()
      expect(result.status).toBe(WorkflowStatus.ARCHIVED)
    })

    it('should throw NotFoundException if workflow not found', async () => {
      mockRepository.findOne.mockResolvedValue(null)

      await expect(
        service.archive('non-existent-id', 'user-id', 'User Name')
      ).rejects.toThrow(NotFoundException)
    })
  })
})
