# 修复 NestJS 项目启动错误计划

## 问题分析

**错误信息**: `QueryFailedError: Duplicate key name 'IDX_3d089674fa4fdf929e8cf07a45'`

**原因**: 
- 数据库中已存在同名的索引
- TypeORM 的 `synchronize: true` 在同步数据库结构时尝试重新创建已存在的索引
- 这通常发生在数据库已有数据，而实体定义有变化时

## 解决方案

### 方案一：重置数据库（推荐，开发环境）

1. 删除现有数据库 `workflow_db`
2. 重新创建数据库
3. 重启 NestJS 服务，让 TypeORM 自动创建表结构

### 方案二：修改数据库配置

在 `database.config.ts` 中添加 `dropSchema: true`，让 TypeORM 先删除旧表再重建。

## 实施步骤

### Step 1: 修改数据库配置
- 在 `database.config.ts` 中临时添加 `dropSchema: true`
- 或者直接删除并重建数据库

### Step 2: 重启服务
- 运行 `pnpm run start:dev` 重启 NestJS 服务

### Step 3: 验证
- 确认服务正常启动
- 确认数据库表结构正确创建

## 具体修改

修改 `/Users/jackxu/Desktop/code/vue/workflow/backend/src/config/database.config.ts`:

```typescript
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export const databaseConfig: TypeOrmModuleOptions = {
  type: 'mysql',
  host: 'localhost',
  port: 3306,
  username: 'root',
  password: 'adminXu888',
  database: 'workflow_db',
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  synchronize: true,
  dropSchema: true,  // 添加此行，开发环境下先删除旧表再重建
  logging: true,
};
```

**注意**: `dropSchema: true` 仅适用于开发环境，生产环境应使用迁移。
