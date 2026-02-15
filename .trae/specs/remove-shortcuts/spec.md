# 删除快捷键功能规范

## Why
用户希望简化应用的快捷键系统，删除所有组件级别的快捷键（如 LogicFlow 流程编辑器的快捷键），只保留 Monaco Editor 代码编辑器的内置快捷键，确保编辑器的所有功能都可以通过快捷键正常使用。

## What Changes
- 删除 LogicFlow 流程编辑器的键盘功能配置
- 删除 FlowEditor 组件中的全局键盘事件监听器
- 删除 FlowToolbar 组件中按钮的快捷键提示文本
- 确保 Monaco Editor 的所有默认快捷键功能正常工作

## Impact
- Affected specs: 无
- Affected code:
  - `src/components/FlowEditor.vue` - 删除键盘配置和事件监听
  - `src/components/FlowToolbar.vue` - 删除快捷键提示

## ADDED Requirements

### Requirement: 删除 LogicFlow 键盘功能
系统 SHALL 禁用 LogicFlow 流程编辑器的内置键盘功能。

#### Scenario: 禁用键盘功能
- **WHEN** LogicFlow 实例初始化时
- **THEN** 不启用键盘功能配置（`keyboard.enabled` 设为 `false` 或移除该配置）

### Requirement: 删除全局键盘事件监听
系统 SHALL 移除 FlowEditor 组件中的全局键盘事件监听器。

#### Scenario: 移除事件监听
- **WHEN** FlowEditor 组件挂载/卸载时
- **THEN** 不再添加/移除 `keydown` 事件监听器

### Requirement: 删除快捷键提示
系统 SHALL 移除 FlowToolbar 组件中所有按钮的快捷键提示文本。

#### Scenario: 移除提示文本
- **WHEN** 用户查看工具栏按钮时
- **THEN** 按钮的 title 属性不再包含快捷键提示（如 `(Ctrl+S)`, `(Ctrl++)`, `(Ctrl+-)` 等）

### Requirement: 保留 Monaco Editor 快捷键
系统 SHALL 确保 Monaco Editor 的所有默认快捷键功能正常可用。

#### Scenario: 编辑器快捷键可用
- **WHEN** 用户在 Monaco Editor 中使用快捷键时
- **THEN** 所有 Monaco Editor 内置快捷键（如 Ctrl+C 复制、Ctrl+V 粘贴、Ctrl+Z 撤销、Ctrl+F 查找等）都能正常工作

## MODIFIED Requirements
无

## REMOVED Requirements

### Requirement: LogicFlow 键盘快捷键
**Reason**: 用户希望简化快捷键系统，只保留 Monaco Editor 的快捷键
**Migration**: 无需迁移，用户通过工具栏按钮或右键菜单操作

### Requirement: Delete 键删除节点
**Reason**: 属于组件级快捷键，需要删除
**Migration**: 用户可通过工具栏的删除按钮或右键菜单删除节点
