import { Injectable, BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import {
  PaginationOptions,
  PaginatedResult,
  NormalizedPaginationParams,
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
    options: PaginationOptions<any>,
  ): Promise<PaginatedResult<T>> {
    const normalizedParams = PaginationHelper.validateAndNormalize(options);

    const { where, include, select, orderBy } = options;

    const queryOptions: any = {
      skip: normalizedParams.skip,
      take: normalizedParams.limit,
    };

    if (where) {
      queryOptions.where = where;
    }

    if (include) {
      queryOptions.include = include;
    }

    if (select) {
      queryOptions.select = select;
    }

    if (orderBy) {
      queryOptions.orderBy = orderBy;
    } else if (normalizedParams.sortBy) {
      queryOptions.orderBy = {
        [normalizedParams.sortBy]: normalizedParams.sortOrder,
      };
    }

    try {
      const [items, total] = await Promise.all([
        model.findMany(queryOptions),
        model.count(where ? { where } : {}),
      ]);

      return PaginationHelper.buildPaginationResponse<T>(
        items as T[],
        total,
        normalizedParams,
      );
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(
        `Pagination query failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  async paginateWithQuery<T>(
    model: PrismaDelegate,
    params: NormalizedPaginationParams,
    queryOptions: {
      where?: Prisma.Args<any, 'findMany'>['where'];
      include?: Prisma.Args<any, 'findMany'>['include'];
      select?: Prisma.Args<any, 'findMany'>['select'];
      orderBy?: Prisma.Args<any, 'findMany'>['orderBy'];
    } = {},
  ): Promise<PaginatedResult<T>> {
    const { where, include, select, orderBy } = queryOptions;

    const findManyOptions: any = {
      skip: params.skip,
      take: params.limit,
    };

    if (where) {
      findManyOptions.where = where;
    }

    if (include) {
      findManyOptions.include = include;
    }

    if (select) {
      findManyOptions.select = select;
    }

    if (orderBy) {
      findManyOptions.orderBy = orderBy;
    } else if (params.sortBy) {
      findManyOptions.orderBy = {
        [params.sortBy]: params.sortOrder,
      };
    }

    try {
      const [items, total] = await Promise.all([
        model.findMany(findManyOptions),
        model.count(where ? { where } : {}),
      ]);

      return PaginationHelper.buildPaginationResponse<T>(
        items as T[],
        total,
        params,
      );
    } catch (error) {
      throw new BadRequestException(
        `Pagination query failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }
}
