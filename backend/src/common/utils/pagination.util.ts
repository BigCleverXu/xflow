import {
  PaginationParams,
  NormalizedPaginationParams,
  PaginatedResult,
  DEFAULT_PAGE,
  DEFAULT_LIMIT,
  MAX_LIMIT,
  DEFAULT_SORT_ORDER,
} from '@/common/interfaces/pagination.interface';

export class PaginationHelper {
  static validateAndNormalize(
    params: PaginationParams,
  ): NormalizedPaginationParams {
    let page = Number(params.page);
    let limit = Number(params.limit);

    if (isNaN(page) || page < 1) {
      page = DEFAULT_PAGE;
    }

    if (isNaN(limit) || limit < 1) {
      limit = DEFAULT_LIMIT;
    }

    if (limit > MAX_LIMIT) {
      limit = MAX_LIMIT;
    }

    const sortOrder = params.sortOrder || DEFAULT_SORT_ORDER;

    return {
      page,
      limit,
      sortBy: params.sortBy,
      sortOrder,
      skip: this.calculateOffset(page, limit),
    };
  }

  static calculateOffset(page: number, limit: number): number {
    const normalizedPage = Math.max(1, page);
    const normalizedLimit = Math.max(1, limit);
    return (normalizedPage - 1) * normalizedLimit;
  }

  static buildPaginationResponse<T>(
    items: T[],
    total: number,
    params: NormalizedPaginationParams,
  ): PaginatedResult<T> {
    const totalPages = total > 0 ? Math.ceil(total / params.limit) : 0;

    return {
      items,
      total,
      page: params.page,
      limit: params.limit,
      totalPages,
    };
  }

  static calculateTotalPages(total: number, limit: number): number {
    if (total <= 0 || limit <= 0) {
      return 0;
    }
    return Math.ceil(total / limit);
  }

  static hasNextPage(page: number, totalPages: number): boolean {
    return page < totalPages;
  }

  static hasPreviousPage(page: number): boolean {
    return page > 1;
  }
}
