# 工作流编辑器问题修复

## Why
1. 版本升级逻辑混乱：当前"发布"操作会创建新版本，但用户期望只有"复制版本"操作才能升级版本号
2. 界面存在冗余按钮：版本选择器旁边和已发布状态下都有"复制版本"按钮
3. 使用原生 `confirm()` 弹窗：与 shadcn-vue 组件风格不一致

## What Changes
- 修改后端 `publish` 方法，使其只更新状态为已发布，不创建新版本
- 移除版本选择器旁边的冗余"复制版本"按钮
- 将 `confirm()` 替换为 shadcn-vue 的 AlertDialog 组件

## Impact
- Affected code:
  - `backend/src/modules/workflow/workflow.service.ts` - publish 方法
  - `src/views/WorkflowEditor.vue` - 界面和确认弹窗

## ADDED Requirements

### Requirement: 版本升级权限控制
系统 SHALL 仅在"复制版本"操作时允许版本升级。

#### Scenario: 用户执行发布操作
- **WHEN** 用户点击"发布"按钮
- **THEN** 系统应将工作流状态更新为"已发布"
- **AND** 系统不应创建新版本
- **AND** 当前版本号保持不变

#### Scenario: 用户执行保存操作
- **WHEN** 用户点击"保存"按钮
- **THEN** 系统应保存草稿快照
- **AND** 系统不应创建新版本

#### Scenario: 用户执行复制版本操作
- **WHEN** 用户点击"复制版本"按钮
- **THEN** 系统应创建新版本
- **AND** 新版本号应为当前最大版本号+1

### Requirement: 统一确认弹窗组件
系统 SHALL 使用 shadcn-vue 的 AlertDialog 组件替代原生 confirm 弹窗。

#### Scenario: 用户切换版本时有未保存更改
- **WHEN** 用户切换版本且存在未保存更改
- **THEN** 系统应显示 AlertDialog 确认弹窗
- **AND** 弹窗应使用 shadcn-vue 风格

#### Scenario: 用户离开页面时有未保存更改
- **WHEN** 用户点击返回按钮且存在未保存更改
- **THEN** 系统应显示 AlertDialog 确认弹窗
- **AND** 弹窗应使用 shadcn-vue 风格

## MODIFIED Requirements

### Requirement: 发布功能
发布操作 SHALL 只更新工作流状态，不创建新版本。

**原有实现** (workflow.service.ts publish方法):
- 获取最新版本号
- 创建新版本记录
- 复制草稿快照到版本快照
- 更新工作流状态和版本号

**修改后**:
- 更新工作流状态为 PUBLISHED
- 不创建新版本记录
- 不更新版本号

### Requirement: 界面按钮布局
移除版本选择器旁边的冗余"复制版本"按钮，只在已发布状态时显示。

**原有实现**:
- 版本选择器旁边有一个"复制版本"按钮
- 已发布状态时显示另一个"复制版本"按钮

**修改后**:
- 移除版本选择器旁边的"复制版本"按钮
- 保留已发布状态时显示的"复制版本"按钮
