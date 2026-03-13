import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from './prisma.service';

describe('PrismaService', () => {
  let service: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PrismaService],
    }).compile();

    service = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('isSoftDeleteModel', () => {
    it('should return true for workflow model', () => {
      const result = (service as any).isSoftDeleteModel('workflow');
      expect(result).toBe(true);
    });

    it('should return false for non-soft-delete models', () => {
      const result = (service as any).isSoftDeleteModel('user');
      expect(result).toBe(false);
    });

    it('should return false for unknown model', () => {
      const result = (service as any).isSoftDeleteModel('unknown');
      expect(result).toBe(false);
    });
  });

  describe('addSoftDeleteFilter', () => {
    it('should return args without includeDeleted when includeDeleted is true', () => {
      const args = { where: { id: '123' }, includeDeleted: true };
      const result = (service as any).addSoftDeleteFilter(args, true);

      expect(result).toEqual({ where: { id: '123' } });
      expect(result.includeDeleted).toBeUndefined();
    });

    it('should add deletedAt filter when includeDeleted is false', () => {
      const args = { where: { id: '123' } };
      const result = (service as any).addSoftDeleteFilter(args, false);

      expect(result).toEqual({
        where: {
          id: '123',
          deletedAt: null,
        },
      });
    });

    it('should add deletedAt filter when includeDeleted is undefined', () => {
      const args = { where: { id: '123' } };
      const result = (service as any).addSoftDeleteFilter(args, undefined);

      expect(result).toEqual({
        where: {
          id: '123',
          deletedAt: null,
        },
      });
    });

    it('should handle args without where clause', () => {
      const args = {};
      const result = (service as any).addSoftDeleteFilter(args, false);

      expect(result).toEqual({
        where: {
          deletedAt: null,
        },
      });
    });

    it('should preserve other args properties', () => {
      const args = {
        where: { id: '123' },
        select: { id: true, name: true },
        includeDeleted: false,
      };
      const result = (service as any).addSoftDeleteFilter(args, false);

      expect(result).toEqual({
        where: {
          id: '123',
          deletedAt: null,
        },
        select: { id: true, name: true },
      });
    });
  });

  describe('findManyWithSoftDelete', () => {
    it('should call findMany with soft delete filter for workflow model', async () => {
      const mockFindMany = jest.fn().mockResolvedValue([{ id: '1' }]);
      (service as any).workflow = { findMany: mockFindMany };

      const result = await service.findManyWithSoftDelete('workflow', {
        where: { name: 'test' },
      });

      expect(mockFindMany).toHaveBeenCalledWith({
        where: { name: 'test', deletedAt: null },
      });
      expect(result).toEqual([{ id: '1' }]);
    });

    it('should call findMany without soft delete filter for non-soft-delete model', async () => {
      const mockFindMany = jest.fn().mockResolvedValue([{ id: '1' }]);
      (service as any).user = { findMany: mockFindMany };

      const result = await service.findManyWithSoftDelete('user', {
        where: { email: 'test@test.com' },
      });

      expect(mockFindMany).toHaveBeenCalledWith({
        where: { email: 'test@test.com' },
      });
      expect(result).toEqual([{ id: '1' }]);
    });

    it('should include deleted records when includeDeleted is true', async () => {
      const mockFindMany = jest.fn().mockResolvedValue([{ id: '1' }]);
      (service as any).workflow = { findMany: mockFindMany };

      const result = await service.findManyWithSoftDelete('workflow', {
        where: { name: 'test' },
        includeDeleted: true,
      });

      expect(mockFindMany).toHaveBeenCalledWith({
        where: { name: 'test' },
      });
    });

    it('should handle empty args', async () => {
      const mockFindMany = jest.fn().mockResolvedValue([]);
      (service as any).workflow = { findMany: mockFindMany };

      const result = await service.findManyWithSoftDelete('workflow');

      expect(mockFindMany).toHaveBeenCalledWith({
        where: {
          deletedAt: null,
        },
      });
    });
  });

  describe('findFirstWithSoftDelete', () => {
    it('should call findFirst with soft delete filter for workflow model', async () => {
      const mockFindFirst = jest.fn().mockResolvedValue({ id: '1' });
      (service as any).workflow = { findFirst: mockFindFirst };

      const result = await service.findFirstWithSoftDelete('workflow', {
        where: { id: '123' },
      });

      expect(mockFindFirst).toHaveBeenCalledWith({
        where: { id: '123', deletedAt: null },
      });
      expect(result).toEqual({ id: '1' });
    });

    it('should call findFirst without soft delete filter for non-soft-delete model', async () => {
      const mockFindFirst = jest.fn().mockResolvedValue({ id: '1' });
      (service as any).user = { findFirst: mockFindFirst };

      const result = await service.findFirstWithSoftDelete('user', {
        where: { email: 'test@test.com' },
      });

      expect(mockFindFirst).toHaveBeenCalledWith({
        where: { email: 'test@test.com' },
      });
    });
  });

  describe('findUniqueWithSoftDelete', () => {
    it('should use findFirst with deletedAt filter for workflow model', async () => {
      const mockFindFirst = jest.fn().mockResolvedValue({ id: '1' });
      (service as any).workflow = { findFirst: mockFindFirst };

      const result = await service.findUniqueWithSoftDelete('workflow', {
        where: { id: '123' },
      });

      expect(mockFindFirst).toHaveBeenCalledWith({
        where: { id: '123', deletedAt: null },
      });
      expect(result).toEqual({ id: '1' });
    });

    it('should use findUnique when includeDeleted is true for workflow model', async () => {
      const mockFindUnique = jest.fn().mockResolvedValue({ id: '1' });
      (service as any).workflow = { findUnique: mockFindUnique };

      const result = await service.findUniqueWithSoftDelete('workflow', {
        where: { id: '123' },
        includeDeleted: true,
      });

      expect(mockFindUnique).toHaveBeenCalledWith({
        where: { id: '123' },
      });
    });

    it('should use findUnique for non-soft-delete model', async () => {
      const mockFindUnique = jest.fn().mockResolvedValue({ id: '1' });
      (service as any).user = { findUnique: mockFindUnique };

      const result = await service.findUniqueWithSoftDelete('user', {
        where: { id: '123' },
      });

      expect(mockFindUnique).toHaveBeenCalledWith({
        where: { id: '123' },
      });
    });

    it('should return null when record not found', async () => {
      const mockFindFirst = jest.fn().mockResolvedValue(null);
      (service as any).workflow = { findFirst: mockFindFirst };

      const result = await service.findUniqueWithSoftDelete('workflow', {
        where: { id: 'nonexistent' },
      });

      expect(result).toBeNull();
    });
  });

  describe('countWithSoftDelete', () => {
    it('should call count with soft delete filter for workflow model', async () => {
      const mockCount = jest.fn().mockResolvedValue(10);
      (service as any).workflow = { count: mockCount };

      const result = await service.countWithSoftDelete('workflow', {
        where: { name: 'test' },
      });

      expect(mockCount).toHaveBeenCalledWith({
        where: { name: 'test', deletedAt: null },
      });
      expect(result).toBe(10);
    });

    it('should call count without soft delete filter for non-soft-delete model', async () => {
      const mockCount = jest.fn().mockResolvedValue(5);
      (service as any).user = { count: mockCount };

      const result = await service.countWithSoftDelete('user', {
        where: { active: true },
      });

      expect(mockCount).toHaveBeenCalledWith({
        where: { active: true },
      });
      expect(result).toBe(5);
    });
  });

  describe('deleteWithSoftDelete', () => {
    it('should update deletedAt for workflow model', async () => {
      const mockUpdate = jest.fn().mockResolvedValue({
        id: '1',
        deletedAt: new Date(),
      });
      (service as any).workflow = { update: mockUpdate };

      const result = await service.deleteWithSoftDelete('workflow', {
        where: { id: '123' },
      });

      expect(mockUpdate).toHaveBeenCalledWith({
        where: { id: '123' },
        data: { deletedAt: expect.any(Date) },
      });
      expect(result.deletedAt).toBeDefined();
    });

    it('should call delete for non-soft-delete model', async () => {
      const mockDelete = jest.fn().mockResolvedValue({ id: '1' });
      (service as any).user = { delete: mockDelete };

      const result = await service.deleteWithSoftDelete('user', {
        where: { id: '123' },
      });

      expect(mockDelete).toHaveBeenCalledWith({
        where: { id: '123' },
      });
    });
  });

  describe('deleteManyWithSoftDelete', () => {
    it('should update deletedAt for workflow model', async () => {
      const mockUpdateMany = jest.fn().mockResolvedValue({ count: 5 });
      (service as any).workflow = { updateMany: mockUpdateMany };

      const result = await service.deleteManyWithSoftDelete('workflow', {
        where: { creatorId: 'user-123' },
      });

      expect(mockUpdateMany).toHaveBeenCalledWith({
        where: { creatorId: 'user-123', deletedAt: null },
        data: { deletedAt: expect.any(Date) },
      });
      expect(result.count).toBe(5);
    });

    it('should call deleteMany for non-soft-delete model', async () => {
      const mockDeleteMany = jest.fn().mockResolvedValue({ count: 3 });
      (service as any).user = { deleteMany: mockDeleteMany };

      const result = await service.deleteManyWithSoftDelete('user', {
        where: { inactive: true },
      });

      expect(mockDeleteMany).toHaveBeenCalledWith({
        where: { inactive: true },
      });
    });

    it('should handle empty where clause for workflow model', async () => {
      const mockUpdateMany = jest.fn().mockResolvedValue({ count: 10 });
      (service as any).workflow = { updateMany: mockUpdateMany };

      const result = await service.deleteManyWithSoftDelete('workflow');

      expect(mockUpdateMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        data: { deletedAt: expect.any(Date) },
      });
    });
  });
});
