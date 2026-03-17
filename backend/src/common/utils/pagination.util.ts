import {
  PaginationParams,
  NormalizedPaginationParams,
  PaginatedResult,
  PaginationOptions,
  DEFAULT_PAGE,
  DEFAULT_LIMIT,
  MAX_LIMIT,
  DEFAULT_SORT_ORDER,
} from '@/common/interfaces/pagination.interface';

export class PaginationHelper {
  static fromQuery<T extends PaginationParams>(
    query: T,
  ): NormalizedPaginationParams {
    return this.validateAndNormalize(query);
  }

  static validateAndNormalize(
    params: PaginationParams = {},
  ): NormalizedPaginationParams {
    const page = this.parsePositiveInt(params.page, DEFAULT_PAGE);
    const limit = Math.min(
      this.parsePositiveInt(params.limit, DEFAULT_LIMIT),
      MAX_LIMIT,
    );
    const sortOrder = params.sortOrder || DEFAULT_SORT_ORDER;

    return {
      page,
      limit,
      sortBy: params.sortBy,
      sortOrder,
      skip: (page - 1) * limit,
    };
  }

  static buildPaginationResponse<T>(
    items: T[],
    total: number,
    params: NormalizedPaginationParams,
  ): PaginatedResult<T> {
    return {
      items,
      total,
      page: params.page,
      limit: params.limit,
      totalPages: total > 0 ? Math.ceil(total / params.limit) : 0,
    };
  }

  static buildOptions<T>(
    params: PaginationParams = {},
    extra?: Omit<
      PaginationOptions<T>,
      'page' | 'limit' | 'sortBy' | 'sortOrder'
    >,
  ): PaginationOptions<T> {
    const normalized = this.validateAndNormalize(params);
    return {
      page: normalized.page,
      limit: normalized.limit,
      sortBy: normalized.sortBy,
      sortOrder: normalized.sortOrder,
      ...extra,
    };
  }

  private static parsePositiveInt(
    value: unknown,
    defaultValue: number,
  ): number {
    const num = Number(value);
    return !isNaN(num) && num >= 1 ? Math.floor(num) : defaultValue;
  }
}
