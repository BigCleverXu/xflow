import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { PaginationService } from '@/common/services/pagination.service';
import { PaginationHelper } from '@/common/utils/pagination.util';

interface MockModel {
  id: string;
  name: string;
  status: string;
}

describe('PaginationService', () => {
  let service: PaginationService;

  const mockDelegate = {
    findMany: jest.fn(),
    count: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PaginationService],
    }).compile();

    service = module.get<PaginationService>(PaginationService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('paginate', () => {
    it('should return paginated results with default parameters', async () => {
      const mockItems: MockModel[] = [
        { id: '1', name: 'Item 1', status: 'active' },
        { id: '2', name: 'Item 2', status: 'active' },
      ];

      mockDelegate.findMany.mockResolvedValue(mockItems);
      mockDelegate.count.mockResolvedValue(25);

      const result = await service.paginate<MockModel>(mockDelegate, {});

      expect(result.items).toEqual(mockItems);
      expect(result.total).toBe(25);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBe(3);
      expect(mockDelegate.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 0,
          take: 10,
        }),
      );
    });

    it('should apply custom pagination parameters', async () => {
      mockDelegate.findMany.mockResolvedValue([]);
      mockDelegate.count.mockResolvedValue(0);

      await service.paginate<MockModel>(mockDelegate, {
        page: 3,
        limit: 20,
      });

      expect(mockDelegate.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 40,
          take: 20,
        }),
      );
    });

    it('should apply where condition', async () => {
      mockDelegate.findMany.mockResolvedValue([]);
      mockDelegate.count.mockResolvedValue(0);

      const whereCondition = { status: 'active' };
      await service.paginate<MockModel>(mockDelegate, {
        where: whereCondition,
      });

      expect(mockDelegate.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: whereCondition,
        }),
      );
      expect(mockDelegate.count).toHaveBeenCalledWith({
        where: whereCondition,
      });
    });

    it('should apply include relations', async () => {
      mockDelegate.findMany.mockResolvedValue([]);
      mockDelegate.count.mockResolvedValue(0);

      const includeOption = { user: true };
      await service.paginate<MockModel>(mockDelegate, {
        include: includeOption,
      });

      expect(mockDelegate.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          include: includeOption,
        }),
      );
    });

    it('should apply select fields', async () => {
      mockDelegate.findMany.mockResolvedValue([]);
      mockDelegate.count.mockResolvedValue(0);

      const selectOption = { id: true, name: true };
      await service.paginate<MockModel>(mockDelegate, {
        select: selectOption,
      });

      expect(mockDelegate.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          select: selectOption,
        }),
      );
    });

    it('should apply custom orderBy', async () => {
      mockDelegate.findMany.mockResolvedValue([]);
      mockDelegate.count.mockResolvedValue(0);

      const orderByOption = { name: 'asc' };
      await service.paginate<MockModel>(mockDelegate, {
        orderBy: orderByOption,
      });

      expect(mockDelegate.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: orderByOption,
        }),
      );
    });

    it('should apply sortBy and sortOrder when no orderBy provided', async () => {
      mockDelegate.findMany.mockResolvedValue([]);
      mockDelegate.count.mockResolvedValue(0);

      await service.paginate<MockModel>(mockDelegate, {
        sortBy: 'createdAt',
        sortOrder: 'asc',
      });

      expect(mockDelegate.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: {
            createdAt: 'asc',
          },
        }),
      );
    });

    it('should prioritize custom orderBy over sortBy', async () => {
      mockDelegate.findMany.mockResolvedValue([]);
      mockDelegate.count.mockResolvedValue(0);

      await service.paginate<MockModel>(mockDelegate, {
        sortBy: 'createdAt',
        sortOrder: 'asc',
        orderBy: { name: 'desc' },
      });

      expect(mockDelegate.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { name: 'desc' },
        }),
      );
    });

    it('should handle empty results', async () => {
      mockDelegate.findMany.mockResolvedValue([]);
      mockDelegate.count.mockResolvedValue(0);

      const result = await service.paginate<MockModel>(mockDelegate, {});

      expect(result.items).toEqual([]);
      expect(result.total).toBe(0);
      expect(result.totalPages).toBe(0);
    });

    it('should throw BadRequestException on query error', async () => {
      mockDelegate.findMany.mockRejectedValue(new Error('Database error'));

      await expect(
        service.paginate<MockModel>(mockDelegate, {}),
      ).rejects.toThrow(BadRequestException);
    });

    it('should enforce maximum limit', async () => {
      mockDelegate.findMany.mockResolvedValue([]);
      mockDelegate.count.mockResolvedValue(0);

      await service.paginate<MockModel>(mockDelegate, {
        limit: 150,
      });

      expect(mockDelegate.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          take: 100,
        }),
      );
    });
  });

  describe('paginateWithQuery', () => {
    it('should paginate with pre-normalized params', async () => {
      const mockItems: MockModel[] = [
        { id: '1', name: 'Item 1', status: 'active' },
      ];

      mockDelegate.findMany.mockResolvedValue(mockItems);
      mockDelegate.count.mockResolvedValue(1);

      const params = PaginationHelper.validateAndNormalize({
        page: 2,
        limit: 5,
      });

      const result = await service.paginateWithQuery<MockModel>(
        mockDelegate,
        params,
        { where: { status: 'active' } },
      );

      expect(result.items).toEqual(mockItems);
      expect(result.page).toBe(2);
      expect(result.limit).toBe(5);
    });
  });
});
