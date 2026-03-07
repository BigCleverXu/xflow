# 工作流列表显示最新发布版本信息 Spec

## Why
当前工作流列表显示的是最新创建的工作流版本和状态信息，但用户更关心的是最新发布的版本及其状态。需要调整列表显示逻辑，让用户能够直观看到每个工作流的最新发布版本情况。

## What Changes
- 后端：修改工作流列表查询接口，返回最新发布版本的信息（版本号、状态、发布时间）
- 后端：添加最新发布版本查询逻辑，基于版本状态 `published` 和创建时间排序
- 前端：更新工作流列表组件，显示最新发布版本信息而非最新创建版本
- 前端：处理无已发布版本的情况，显示友好提示

## Impact
- Affected specs: 工作流列表展示、版本状态管理
- Affected code:
  - `backend/src/modules/workflow/workflow.service.ts`
  - `backend/src/modules/workflow/workflow.controller.ts`
  - `backend/src/modules/workflow/entities/workflow.entity.ts`
  - `src/views/WorkflowList.vue`
  - `src/types/api/index.ts`

## ADDED Requirements

### Requirement: 最新发布版本信息展示
系统 SHALL 在工作流列表中显示每个工作流的最新发布版本信息，而非最新创建版本。

#### Scenario: 存在已发布版本
- **WHEN** 工作流存在一个或多个已发布版本
- **THEN** 列表显示最新发布版本的版本号和状态
- **AND** 显示该版本的发布时间

#### Scenario: 不存在已发布版本
- **WHEN** 工作流没有任何已发布版本（全部为草稿）
- **THEN** 列表显示"未发布"状态
- **AND** 版本号显示为当前最新草稿版本号

#### Scenario: 发布新版本后自动更新
- **WHEN** 用户发布工作流的新版本
- **THEN** 列表自动更新为显示最新发布的版本信息

### Requirement: 后端数据查询优化
系统 SHALL 提供最新发布版本信息的查询能力。

#### Scenario: 查询工作流列表时关联最新发布版本
- **WHEN** 前端请求工作流列表
- **THEN** 后端返回每个工作流的最新发布版本信息
- **AND** 包含版本号、版本状态、发布时间等字段

#### Scenario: 性能优化
- **WHEN** 查询大量工作流时
- **THEN** 使用高效的 SQL 查询避免 N+1 问题
- **AND** 可考虑使用 LEFT JOIN 或子查询优化

### Requirement: 前端展示调整
前端 SHALL 正确展示最新发布版本信息。

#### Scenario: 状态徽章显示
- **WHEN** 工作流有已发布版本
- **THEN** 显示"已发布"状态徽章
- **AND** 显示最新发布版本号（如 v2）

#### Scenario: 无发布版本显示
- **WHEN** 工作流只有草稿版本
- **THEN** 显示"草稿"状态徽章
- **AND** 显示当前最新版本号

## MODIFIED Requirements

### Requirement: Workflow 实体扩展
Workflow 实体需要扩展以支持最新发布版本信息的展示。

- 添加 `latestPublishedVersion` 字段（可选）：最新发布版本号
- 添加 `latestPublishedAt` 字段（可选）：最新发布时间

### Requirement: 工作流列表 API 响应
工作流列表 API 响应需要包含最新发布版本信息。

```typescript
interface WorkflowListItem {
  id: string
  name: string
  description?: string
  status: WorkflowStatus
  currentVersion: number
  // 新增字段
  latestPublishedVersion?: number
  latestPublishedAt?: string
  creatorId: string
  creatorName: string
  createdAt: string
  updatedAt: string
}
```
