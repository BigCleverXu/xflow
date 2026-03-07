# 工作流编辑器交互逻辑优化 Spec

## Why

当前工作流编辑器的编辑权限判断基于工作流整体状态，而非当前选中版本的状态，导致用户在查看已发布版本时仍可编辑（如果工作流整体状态为草稿）。同时，工作流编辑器默认加载最新版本而非已发布版本，不符合实际业务需求。

## What Changes

- 修改编辑权限判断逻辑，基于当前选中版本的状态而非工作流整体状态
- 新增后端 API 接口：获取工作流的已发布版本
- 修改前端加载逻辑：优先加载已发布版本，如无已发布版本则加载最新版本
- 优化用户提示信息，明确告知当前版本的编辑权限状态

## Impact

- Affected specs: enhance-workflow-status-management, workflow-version-management
- Affected code:
  - `backend/src/modules/workflow-version/workflow-version.service.ts`
  - `backend/src/modules/workflow-version/workflow-version.controller.ts`
  - `src/views/WorkflowEditor.vue`
  - `src/api/workflow-version.ts`

## ADDED Requirements

### Requirement: 版本状态驱动的编辑权限控制

系统应基于当前选中版本的状态来控制编辑权限，而非工作流整体状态。

#### Scenario: 选择已发布版本时禁用编辑

- **WHEN** 用户在版本选择下拉菜单中选择状态为"已发布"的版本
- **THEN** 工作流编辑区域应立即变为不可编辑状态
- **AND** 所有编辑控件（保存按钮、节点编辑、拖拽功能等）需禁用
- **AND** 显示提示信息告知用户当前版本不可编辑

#### Scenario: 选择非已发布版本时启用编辑

- **WHEN** 用户切换至状态不为"已发布"的版本（草稿或历史）
- **THEN** 工作流编辑区域应恢复可编辑状态
- **AND** 所有编辑控件需启用并恢复正常视觉状态

### Requirement: 优先加载已发布版本

系统应在打开工作流编辑器时优先加载已发布版本。

#### Scenario: 存在已发布版本时优先加载

- **WHEN** 用户打开工作流编辑器
- **AND** 该工作流存在已发布状态的版本
- **THEN** 系统应加载最新发布的版本（按发布时间倒序）
- **AND** 版本选择下拉菜单应显示该已发布版本

#### Scenario: 不存在已发布版本时加载最新版本

- **WHEN** 用户打开工作流编辑器
- **AND** 该工作流不存在已发布状态的版本
- **THEN** 系统应加载最新版本
- **AND** 版本选择下拉菜单应显示该最新版本

### Requirement: 后端获取已发布版本 API

系统应提供获取工作流已发布版本的 API 接口。

#### Scenario: 获取已发布版本成功

- **WHEN** 前端请求获取工作流的已发布版本
- **AND** 该工作流存在已发布版本
- **THEN** 返回最新发布的版本信息
- **AND** 多个已发布版本按发布时间倒序排列

#### Scenario: 无已发布版本时返回空

- **WHEN** 前端请求获取工作流的已发布版本
- **AND** 该工作流不存在已发布版本
- **THEN** 返回 null 或空响应

## MODIFIED Requirements

### Requirement: 编辑权限判断逻辑

原有的编辑权限判断基于工作流整体状态，现修改为基于当前选中版本状态。

**原逻辑**:

```typescript
const isReadOnly = computed(() => {
  return workflow.value?.status === 'published'
})
```

**新逻辑**:

```typescript
const isReadOnly = computed(() => {
  return currentVersion.value?.status === 'published'
})
```

### Requirement: 工作流编辑器初始化加载逻辑

原有的初始化加载逻辑为加载最新版本，现修改为优先加载已发布版本。

**原逻辑**: 调用 `getLatest` API 获取最新版本
**新逻辑**: 先调用 `getPublished` API 获取已发布版本，如无则调用 `getLatest` 获取最新版本
