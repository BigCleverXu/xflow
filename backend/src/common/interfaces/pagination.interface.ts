import { Prisma } from '@prisma/client';

export type SortOrder = 'asc' | 'desc';

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: SortOrder;
}

export interface NormalizedPaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder: SortOrder;
  skip: number;
}

export interface PaginationOptions<T> {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: SortOrder;
  where?: Prisma.Args<T, 'findMany'>['where'];
  include?: Prisma.Args<T, 'findMany'>['include'];
  select?: Prisma.Args<T, 'findMany'>['select'];
  orderBy?: Prisma.Args<T, 'findMany'>['orderBy'];
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 10;
export const MAX_LIMIT = 100;
export const DEFAULT_SORT_ORDER: SortOrder = 'desc';
