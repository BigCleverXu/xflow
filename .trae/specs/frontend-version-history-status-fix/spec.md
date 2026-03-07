# 前端版本状态历史状态支持修复规范

## Why

前端缺少对版本 `history` 状态的支持，导致当后端返回 `history` 状态时，前端错误地将其显示为"草稿"状态，而不是"历史"状态。这影响了用户对版本状态的正确理解。

## What Changes

- 更新前端类型定义 `VersionStatus`，添加 `'history'` 状态
- 更新前端 `versionStatusMap`，添加 `history` 状态的显示映射
- 检查并更新所有使用版本状态的前端组件

## Impact

- Affected specs: 工作流版本发布功能
- Affected code:
  - `src/types/api/index.ts` - 类型定义
  - `src/views/WorkflowEditor.vue` - 版本状态映射
  - 其他可能使用版本状态的组件

## ADDED Requirements

### Requirement: 前端版本状态类型定义

系统 SHALL 在前端类型定义中支持 `history` 状态。

#### Scenario: 类型定义更新

- **WHEN** 定义 `VersionStatus` 类型
- **THEN** 类型应包含 `'draft' | 'published' | 'history'`

### Requirement: 前端版本状态显示映射

系统 SHALL 在前端正确显示 `history` 状态的版本。

#### Scenario: 版本状态映射

- **WHEN** 渲染版本状态标签
- **AND** 版本状态为 `history`
- **THEN** 应显示"历史"标签
- **AND** 标签样式应与草稿状态区分

#### Scenario: 版本状态颜色

- **WHEN** 显示历史版本状态
- **THEN** 标签应使用适当的颜色（如 `outline` 或 `secondary` 变体）
- **AND** 颜色应与草稿状态不同

## MODIFIED Requirements

### Requirement: 版本状态类型

前端版本状态类型 SHALL 包含三种状态。

**原有定义**:

```typescript
export type VersionStatus = 'draft' | 'published'
```

**修改后**:

```typescript
export type VersionStatus = 'draft' | 'published' | 'history'
```

### Requirement: 版本状态映射

前端版本状态映射 SHALL 包含历史状态。

**原有实现**:

```typescript
const versionStatusMap: Record<string, { label: string; variant: 'secondary' | 'success' }> = {
  draft: { label: '草稿', variant: 'secondary' },
  published: { label: '已发布', variant: 'success' }
}
```

**修改后**:

```typescript
const versionStatusMap: Record<string, { label: string; variant: 'secondary' | 'success' | 'outline' }> = {
  draft: { label: '草稿', variant: 'secondary' },
  published: { label: '已发布', variant: 'success' },
  history: { label: '历史', variant: 'outline' }
}
```
