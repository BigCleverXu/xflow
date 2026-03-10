# 移除工作流列表复制功能 Spec

## Why
用户要求从工作流列表界面中移除复制按钮及其相关功能实现，简化界面操作。

## What Changes
- 从 `WorkflowList.vue` 中删除复制按钮的 DOM 元素
- 移除 `handleCopy` 事件处理函数
- 移除 `copyingWorkflowId` 状态变量
- 移除 `Copy` 图标导入
- 保留后端 API（WorkflowEditor.vue 中的"复制版本"按钮仍在使用）

## Impact
- Affected code:
  - `src/views/WorkflowList.vue` - 前端界面
  - `tests/views/WorkflowList.test.ts` - 相关测试（如果存在）

## ADDED Requirements
### Requirement: 移除复制按钮
系统 SHALL 从工作流列表界面移除复制按钮及其相关功能。

#### Scenario: 用户查看工作流列表
- **WHEN** 用户打开工作流列表页面
- **THEN** 每行工作流的操作列中不应显示复制按钮
- **AND** 界面布局应保持正常，无空白或错乱

#### Scenario: 用户操作工作流
- **WHEN** 用户查看工作流操作按钮
- **THEN** 应显示编辑、查看执行信息、发布（草稿状态）、删除按钮
- **AND** 不应显示复制按钮

## REMOVED Requirements
### Requirement: 工作流列表复制功能
**Reason**: 用户要求移除此功能
**Migration**: 无需迁移，用户可通过 WorkflowEditor 界面的"复制版本"按钮复制已发布的工作流版本
