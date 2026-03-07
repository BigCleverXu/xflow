# 工作流列表添加最新版本状态字段 Spec

## Why
当前工作流列表已显示发布版本号和最新版本号，但缺少最新版本的状态信息。用户需要知道当前最新版本是草稿、已发布还是历史状态，以便更好地了解工作流的版本状态。

## What Changes
- 后端：在 Workflow 实体中添加 `currentVersionStatus` 字段，存储最新版本的状态
- 后端：修改工作流列表查询接口，返回最新版本状态
- 后端：修改版本创建和发布逻辑，同步更新最新版本状态
- 前端：更新工作流列表组件，显示最新版本状态
- 前端：更新类型定义

## Impact
- Affected specs: 工作流列表展示、版本状态管理
- Affected code:
  - `backend/src/modules/workflow/entities/workflow.entity.ts`
  - `backend/src/modules/workflow/workflow.service.ts`
  - `backend/src/migrations/` (新增迁移文件)
  - `src/views/WorkflowList.vue`
  - `src/types/api/index.ts`

## ADDED Requirements

### Requirement: 最新版本状态字段
系统 SHALL 在工作流列表中显示每个工作流的最新版本状态。

#### Scenario: 显示最新版本状态
- **WHEN** 工作流有最新版本
- **THEN** 列表显示该版本的状态（草稿/已发布/历史）

#### Scenario: 版本状态同步更新
- **WHEN** 创建新版本或发布版本
- **THEN** 工作流的 `currentVersionStatus` 字段自动更新

### Requirement: 后端数据模型扩展
Workflow 实体需要扩展以支持最新版本状态。

- 添加 `currentVersionStatus` 字段：最新版本状态（draft/published/history）

### Requirement: 工作流列表 API 响应
工作流列表 API 响应需要包含最新版本状态。

```typescript
interface WorkflowListItem {
  id: string
  name: string
  description?: string
  status: WorkflowStatus
  currentVersion: number
  currentVersionStatus: VersionStatus  // 新增字段
  latestPublishedVersion?: number
  latestPublishedAt?: string
  creatorId: string
  creatorName: string
  createdAt: string
  updatedAt: string
}
```

## MODIFIED Requirements

### Requirement: 版本创建逻辑
创建新版本时，需要更新工作流的 `currentVersionStatus` 字段为 `draft`。

### Requirement: 版本发布逻辑
发布版本时，需要更新工作流的 `currentVersionStatus` 字段为 `published`。
