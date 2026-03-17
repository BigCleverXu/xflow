import { Injectable, BadRequestException } from '@nestjs/common';
import {
  PaginationOptions,
  PaginatedResult,
} from '@/common/interfaces/pagination.interface';
import { PaginationHelper } from '@/common/utils/pagination.util';

type PrismaDelegate = {
  findMany: (args?: unknown) => Promise<unknown[]>;
  count: (args?: { where?: unknown }) => Promise<number>;
};

@Injectable()
export class PaginationService {
  async paginate<T>(
    model: PrismaDelegate,
    options: PaginationOptions<any> = {},
  ): Promise<PaginatedResult<T>> {
    const params = PaginationHelper.validateAndNormalize(options);
    const { where, include, select, orderBy } = options;

    const queryOptions: Record<string, unknown> = {
      skip: params.skip,
      take: params.limit,
    };

    if (where) queryOptions.where = where;
    if (include) queryOptions.include = include;
    if (select) queryOptions.select = select;
    if (orderBy) {
      queryOptions.orderBy = orderBy;
    } else if (params.sortBy) {
      queryOptions.orderBy = { [params.sortBy]: params.sortOrder };
    }

    try {
      const [items, total] = await Promise.all([
        model.findMany(queryOptions),
        model.count(where ? { where } : {}),
      ]);

      return PaginationHelper.buildPaginationResponse<T>(
        items as T[],
        total,
        params,
      );
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new BadRequestException(
        `Pagination query failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }
}
