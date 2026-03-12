# Prisma 软删除中间件修复 Spec

## Why
项目使用 Prisma ORM 后，工作流列表的软删除功能失效。原因是 Prisma 不会自动过滤 `deletedAt` 不为 null 的记录，需要在每个查询中手动添加过滤条件，这容易遗漏且维护成本高。通过 Prisma 中间件可以全局自动处理软删除逻辑。

## What Changes
- 在 `PrismaService` 中添加 Prisma 中间件，自动处理软删除逻辑
- 查询操作自动过滤已删除记录（`deletedAt` 不为 null）
- 删除操作自动转换为软删除（设置 `deletedAt` 为当前时间）
- 支持通过 `includeDeleted` 选项查询包含已删除的记录
- 更新相关服务的查询逻辑以兼容中间件

## Impact
- Affected specs: 数据访问层、工作流服务
- Affected code:
  - `backend/src/prisma/prisma.service.ts` - 核心中间件实现
  - `backend/src/modules/workflow/workflow.service.ts` - 移除手动过滤逻辑
  - `backend/src/modules/workflow-version/workflow-version.service.ts` - 更新查询逻辑
  - `backend/src/modules/workflow-execution/workflow-execution.service.ts` - 更新查询逻辑

## ADDED Requirements

### Requirement: Prisma 软删除中间件
系统 SHALL 通过 Prisma 中间件自动处理所有模型的软删除逻辑。

#### Scenario: 查询时自动过滤已删除记录
- **WHEN** 执行任何 `findMany`、`findFirst`、`findUnique`、`count` 查询
- **THEN** 自动添加 `deletedAt: null` 过滤条件，排除已删除记录

#### Scenario: 删除时自动转换为软删除
- **WHEN** 执行 `delete` 或 `deleteMany` 操作
- **THEN** 自动转换为 `update` 操作，设置 `deletedAt` 为当前时间

#### Scenario: 支持查询已删除记录
- **WHEN** 查询参数中包含 `includeDeleted: true`
- **THEN** 返回包含已删除记录的完整结果

#### Scenario: 支持恢复已删除记录
- **WHEN** 对已删除记录执行更新操作设置 `deletedAt: null`
- **THEN** 记录恢复正常状态，可在常规查询中显示

### Requirement: 支持多模型软删除
系统 SHALL 自动检测模型是否支持软删除（是否包含 `deletedAt` 字段）。

#### Scenario: 自动检测软删除模型
- **WHEN** 模型包含 `deletedAt` 字段
- **THEN** 中间件自动应用软删除逻辑

#### Scenario: 非软删除模型正常处理
- **WHEN** 模型不包含 `deletedAt` 字段
- **THEN** 中间件跳过软删除处理，执行原始操作

### Requirement: 事务支持
系统 SHALL 在事务中正确处理软删除逻辑。

#### Scenario: 事务中的软删除
- **WHEN** 在事务中执行删除操作
- **THEN** 软删除逻辑正确应用于事务上下文

## MODIFIED Requirements

### Requirement: WorkflowService 查询逻辑
移除手动的软删除过滤逻辑，依赖中间件自动处理。

#### Scenario: findAll 方法
- **WHEN** 调用 `findAll` 方法
- **THEN** 中间件自动过滤已删除的工作流记录

#### Scenario: remove 方法
- **WHEN** 调用 `remove` 方法
- **THEN** 中间件自动将删除转换为软删除

### Requirement: WorkflowVersionService 查询逻辑
更新查询逻辑以兼容软删除中间件。

#### Scenario: 查询工作流版本
- **WHEN** 查询工作流版本时关联查询工作流
- **THEN** 正确处理已删除工作流的关联记录

### Requirement: WorkflowExecutionService 查询逻辑
更新执行记录查询逻辑。

#### Scenario: 查询执行记录
- **WHEN** 查询工作流执行记录
- **THEN** 正确处理与已删除工作流的关联关系
