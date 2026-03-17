import { PaginationHelper } from '@/common/utils/pagination.util';
import {
  DEFAULT_PAGE,
  DEFAULT_LIMIT,
  MAX_LIMIT,
  DEFAULT_SORT_ORDER,
} from '@/common/interfaces/pagination.interface';

describe('PaginationHelper', () => {
  describe('validateAndNormalize', () => {
    it('should return default values when no params provided', () => {
      const result = PaginationHelper.validateAndNormalize({});

      expect(result.page).toBe(DEFAULT_PAGE);
      expect(result.limit).toBe(DEFAULT_LIMIT);
      expect(result.sortOrder).toBe(DEFAULT_SORT_ORDER);
      expect(result.skip).toBe(0);
    });

    it('should return default values when undefined params provided', () => {
      const result = PaginationHelper.validateAndNormalize(undefined as any);

      expect(result.page).toBe(DEFAULT_PAGE);
      expect(result.limit).toBe(DEFAULT_LIMIT);
      expect(result.sortOrder).toBe(DEFAULT_SORT_ORDER);
      expect(result.skip).toBe(0);
    });

    it('should normalize invalid page values', () => {
      expect(PaginationHelper.validateAndNormalize({ page: 0 }).page).toBe(
        DEFAULT_PAGE,
      );
      expect(PaginationHelper.validateAndNormalize({ page: -1 }).page).toBe(
        DEFAULT_PAGE,
      );
      expect(PaginationHelper.validateAndNormalize({ page: NaN }).page).toBe(
        DEFAULT_PAGE,
      );
      expect(
        PaginationHelper.validateAndNormalize({ page: undefined }).page,
      ).toBe(DEFAULT_PAGE);
    });

    it('should normalize invalid limit values', () => {
      expect(PaginationHelper.validateAndNormalize({ limit: 0 }).limit).toBe(
        DEFAULT_LIMIT,
      );
      expect(PaginationHelper.validateAndNormalize({ limit: -1 }).limit).toBe(
        DEFAULT_LIMIT,
      );
      expect(PaginationHelper.validateAndNormalize({ limit: NaN }).limit).toBe(
        DEFAULT_LIMIT,
      );
      expect(
        PaginationHelper.validateAndNormalize({ limit: undefined }).limit,
      ).toBe(DEFAULT_LIMIT);
    });

    it('should enforce maximum limit', () => {
      expect(PaginationHelper.validateAndNormalize({ limit: 150 }).limit).toBe(
        MAX_LIMIT,
      );
      expect(PaginationHelper.validateAndNormalize({ limit: 100 }).limit).toBe(
        100,
      );
      expect(PaginationHelper.validateAndNormalize({ limit: 101 }).limit).toBe(
        MAX_LIMIT,
      );
    });

    it('should accept valid pagination params', () => {
      const result = PaginationHelper.validateAndNormalize({
        page: 2,
        limit: 20,
        sortBy: 'name',
        sortOrder: 'asc',
      });

      expect(result.page).toBe(2);
      expect(result.limit).toBe(20);
      expect(result.sortBy).toBe('name');
      expect(result.sortOrder).toBe('asc');
      expect(result.skip).toBe(20);
    });

    it('should use default sortOrder when not provided', () => {
      const result = PaginationHelper.validateAndNormalize({
        sortBy: 'createdAt',
      });
      expect(result.sortOrder).toBe(DEFAULT_SORT_ORDER);
    });

    it('should calculate correct skip value', () => {
      expect(
        PaginationHelper.validateAndNormalize({ page: 1, limit: 10 }).skip,
      ).toBe(0);
      expect(
        PaginationHelper.validateAndNormalize({ page: 2, limit: 10 }).skip,
      ).toBe(10);
      expect(
        PaginationHelper.validateAndNormalize({ page: 3, limit: 25 }).skip,
      ).toBe(50);
    });

    it('should floor decimal values', () => {
      const result = PaginationHelper.validateAndNormalize({
        page: 2.5,
        limit: 15.9,
      });
      expect(result.page).toBe(2);
      expect(result.limit).toBe(15);
    });
  });

  describe('fromQuery', () => {
    it('should parse pagination params from query object', () => {
      const result = PaginationHelper.fromQuery({
        page: 2,
        limit: 20,
        sortBy: 'name',
        sortOrder: 'asc',
      });

      expect(result.page).toBe(2);
      expect(result.limit).toBe(20);
      expect(result.sortBy).toBe('name');
      expect(result.sortOrder).toBe('asc');
      expect(result.skip).toBe(20);
    });

    it('should use defaults for missing params', () => {
      const result = PaginationHelper.fromQuery({});

      expect(result.page).toBe(DEFAULT_PAGE);
      expect(result.limit).toBe(DEFAULT_LIMIT);
      expect(result.sortOrder).toBe(DEFAULT_SORT_ORDER);
    });
  });

  describe('buildPaginationResponse', () => {
    it('should build correct pagination response', () => {
      const items = [{ id: 1 }, { id: 2 }];
      const params = PaginationHelper.validateAndNormalize({
        page: 1,
        limit: 10,
      });

      const result = PaginationHelper.buildPaginationResponse(
        items,
        25,
        params,
      );

      expect(result.items).toEqual(items);
      expect(result.total).toBe(25);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBe(3);
    });

    it('should handle empty results', () => {
      const params = PaginationHelper.validateAndNormalize({
        page: 1,
        limit: 10,
      });

      const result = PaginationHelper.buildPaginationResponse([], 0, params);

      expect(result.items).toEqual([]);
      expect(result.total).toBe(0);
      expect(result.totalPages).toBe(0);
    });

    it('should calculate totalPages correctly', () => {
      const params = PaginationHelper.validateAndNormalize({
        page: 1,
        limit: 10,
      });

      expect(
        PaginationHelper.buildPaginationResponse([], 0, params).totalPages,
      ).toBe(0);
      expect(
        PaginationHelper.buildPaginationResponse([1], 1, params).totalPages,
      ).toBe(1);
      expect(
        PaginationHelper.buildPaginationResponse([1], 10, params).totalPages,
      ).toBe(1);
      expect(
        PaginationHelper.buildPaginationResponse([1], 11, params).totalPages,
      ).toBe(2);
      expect(
        PaginationHelper.buildPaginationResponse([1], 100, params).totalPages,
      ).toBe(10);
    });
  });

  describe('buildOptions', () => {
    it('should build pagination options with extra params', () => {
      const result = PaginationHelper.buildOptions(
        { page: 2, limit: 20 },
        { where: { status: 'active' } },
      );

      expect(result.page).toBe(2);
      expect(result.limit).toBe(20);
      expect(result.where).toEqual({ status: 'active' });
    });

    it('should work without extra params', () => {
      const result = PaginationHelper.buildOptions({ page: 1, limit: 10 });

      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.where).toBeUndefined();
    });

    it('should use defaults when no params provided', () => {
      const result = PaginationHelper.buildOptions();

      expect(result.page).toBe(DEFAULT_PAGE);
      expect(result.limit).toBe(DEFAULT_LIMIT);
    });
  });
});
