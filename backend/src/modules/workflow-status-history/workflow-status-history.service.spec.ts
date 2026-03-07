import { Test, TestingModule } from '@nestjs/testing'
import { getRepositoryToken } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { NotFoundException } from '@nestjs/common'
import { WorkflowStatusHistoryService } from './workflow-status-history.service'
import { WorkflowStatusHistory } from './entities/workflow-status-history.entity'
import { CreateWorkflowStatusHistoryDto } from './dto/create-workflow-status-history.dto'

describe('WorkflowStatusHistoryService', () => {
  let service: WorkflowStatusHistoryService
  let repository: Repository<WorkflowStatusHistory>

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn()
  }

  const mockWorkflowId = 'test-workflow-id'
  const mockStatusHistoryId = 'test-status-history-id'

  const mockCreateDto: CreateWorkflowStatusHistoryDto = {
    workflowId: mockWorkflowId,
    fromStatus: 'draft',
    toStatus: 'published',
    changedById: 'user-id',
    changedByName: 'Test User',
    reason: 'Test reason'
  }

  const mockStatusHistory: WorkflowStatusHistory = {
    id: mockStatusHistoryId,
    workflowId: mockWorkflowId,
    fromStatus: 'draft',
    toStatus: 'published',
    changedAt: new Date(),
    changedById: 'user-id',
    changedByName: 'Test User',
    reason: 'Test reason',
    workflow: null as any
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WorkflowStatusHistoryService,
        {
          provide: getRepositoryToken(WorkflowStatusHistory),
          useValue: mockRepository
        }
      ]
    }).compile()

    service = module.get<WorkflowStatusHistoryService>(WorkflowStatusHistoryService)
    repository = module.get<Repository<WorkflowStatusHistory>>(getRepositoryToken(WorkflowStatusHistory))
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('should be defined', () => {
    expect(service).toBeDefined()
  })

  describe('create', () => {
    it('should create a status history record successfully', async () => {
      mockRepository.create.mockReturnValue(mockStatusHistory)
      mockRepository.save.mockResolvedValue(mockStatusHistory)

      const result = await service.create(mockWorkflowId, mockCreateDto)

      expect(mockRepository.create).toHaveBeenCalledWith({
        ...mockCreateDto,
        workflowId: mockWorkflowId
      })
      expect(mockRepository.save).toHaveBeenCalledWith(mockStatusHistory)
      expect(result).toEqual(mockStatusHistory)
    })
  })

  describe('findByWorkflow', () => {
    it('should return an array of status history records', async () => {
      const mockStatusHistories = [mockStatusHistory]
      mockRepository.find.mockResolvedValue(mockStatusHistories)

      const result = await service.findByWorkflow(mockWorkflowId)

      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { workflowId: mockWorkflowId },
        order: { changedAt: 'DESC' }
      })
      expect(result).toEqual(mockStatusHistories)
    })

    it('should return an empty array when no records found', async () => {
      mockRepository.find.mockResolvedValue([])

      const result = await service.findByWorkflow(mockWorkflowId)

      expect(result).toEqual([])
    })
  })

  describe('findOne', () => {
    it('should return a status history record by id', async () => {
      mockRepository.findOne.mockResolvedValue(mockStatusHistory)

      const result = await service.findOne(mockStatusHistoryId)

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockStatusHistoryId }
      })
      expect(result).toEqual(mockStatusHistory)
    })

    it('should throw NotFoundException when record not found', async () => {
      mockRepository.findOne.mockResolvedValue(null)

      await expect(service.findOne(mockStatusHistoryId)).rejects.toThrow(NotFoundException)
      await expect(service.findOne(mockStatusHistoryId)).rejects.toThrow(
        `WorkflowStatusHistory with ID "${mockStatusHistoryId}" not found`
      )
    })
  })

  describe('findLatest', () => {
    it('should return the latest status history record', async () => {
      mockRepository.findOne.mockResolvedValue(mockStatusHistory)

      const result = await service.findLatest(mockWorkflowId)

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { workflowId: mockWorkflowId },
        order: { changedAt: 'DESC' }
      })
      expect(result).toEqual(mockStatusHistory)
    })

    it('should return null when no records found', async () => {
      mockRepository.findOne.mockResolvedValue(null)

      const result = await service.findLatest(mockWorkflowId)

      expect(result).toBeNull()
    })
  })
})
