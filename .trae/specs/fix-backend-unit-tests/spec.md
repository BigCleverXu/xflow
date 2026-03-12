# 修复后端单元测试 Spec

## Why
上一个 Prisma 软删除功能实现后，部分测试文件的 mock 对象没有更新，导致测试失败。需要修复这些测试文件以确保所有单元测试通过。

## What Changes
- 修复 `prisma.service.spec.ts` 中的类型错误
- 更新 `workflow-version.service.spec.ts` 添加 `findUniqueWithSoftDelete` mock
- 更新 `workflow-execution.service.spec.ts` 添加 `findUniqueWithSoftDelete` mock

## Impact
- Affected specs: 测试文件
- Affected code:
  - `backend/src/prisma/prisma.service.spec.ts`
  - `backend/src/modules/workflow-version/workflow-version.service.spec.ts`
  - `backend/src/modules/workflow-execution/workflow-execution.service.spec.ts`

## ADDED Requirements

### Requirement: 测试文件 Mock 更新
测试文件 SHALL 正确 mock PrismaService 的软删除方法。

#### Scenario: workflow-version.service.spec.ts
- **WHEN** 运行 WorkflowVersionService 测试
- **THEN** mockPrismaService 应包含 `findUniqueWithSoftDelete` 方法

#### Scenario: workflow-execution.service.spec.ts
- **WHEN** 运行 WorkflowExecutionService 测试
- **THEN** mockPrismaService 应包含 `findUniqueWithSoftDelete` 方法

#### Scenario: prisma.service.spec.ts
- **WHEN** 运行 PrismaService 测试
- **THEN** 测试代码不应有类型错误
