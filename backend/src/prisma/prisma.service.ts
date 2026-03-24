import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';

const SOFT_DELETE_MODELS = ['workflow'] as const;

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const adapter = new PrismaMariaDb({
      host: process.env.DATABASE_HOST,
      user: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_NAME,
      port: parseInt(process.env.DATABASE_PORT || '3306', 10),
    });
    super({
      adapter,
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  private isSoftDeleteModel(model: string): boolean {
    return (SOFT_DELETE_MODELS as readonly string[]).includes(model);
  }

  private addSoftDeleteFilter<T extends Record<string, any>>(
    args: T,
    includeDeleted?: boolean,
  ): T {
    if (includeDeleted) {
      const { includeDeleted: _, ...rest } = args;
      return rest as T;
    }
    const { includeDeleted: _, ...rest } = args;
    return {
      ...rest,
      where: {
        ...(rest.where || {}),
        deletedAt: null,
      },
    } as unknown as T;
  }

  async findManyWithSoftDelete<T>(
    model: string,
    args: Record<string, any> = {},
  ): Promise<T[]> {
    if (this.isSoftDeleteModel(model)) {
      args = this.addSoftDeleteFilter(args, args.includeDeleted);
    }
    return (this as any)[model].findMany(args);
  }

  async findFirstWithSoftDelete<T>(
    model: string,
    args: Record<string, any> = {},
  ): Promise<T | null> {
    if (this.isSoftDeleteModel(model)) {
      args = this.addSoftDeleteFilter(args, args.includeDeleted);
    }
    return (this as any)[model].findFirst(args);
  }

  async findUniqueWithSoftDelete<T = any>(
    model: string,
    args: Record<string, any>,
  ): Promise<T | null> {
    if (this.isSoftDeleteModel(model)) {
      const includeDeleted = args.includeDeleted;
      if (!includeDeleted) {
        return (this as any)[model].findFirst({
          ...args,
          where: {
            ...(args.where || {}),
            deletedAt: null,
          },
        });
      }
      const { includeDeleted: _, ...rest } = args;
      return (this as any)[model].findUnique(rest);
    }
    return (this as any)[model].findUnique(args);
  }

  async countWithSoftDelete(
    model: string,
    args: Record<string, any> = {},
  ): Promise<number> {
    if (this.isSoftDeleteModel(model)) {
      args = this.addSoftDeleteFilter(args, args.includeDeleted);
    }
    return (this as any)[model].count(args);
  }

  async deleteWithSoftDelete<T = any>(
    model: string,
    args: Record<string, any>,
  ): Promise<T> {
    if (this.isSoftDeleteModel(model)) {
      return (this as any)[model].update({
        ...args,
        data: {
          deletedAt: new Date(),
        },
      });
    }
    return (this as any)[model].delete(args);
  }

  async deleteManyWithSoftDelete(
    model: string,
    args: Record<string, any> = {},
  ): Promise<{ count: number }> {
    if (this.isSoftDeleteModel(model)) {
      return (this as any)[model].updateMany({
        where: {
          ...(args.where || {}),
          deletedAt: null,
        },
        data: {
          deletedAt: new Date(),
        },
      });
    }
    return (this as any)[model].deleteMany(args);
  }
}
