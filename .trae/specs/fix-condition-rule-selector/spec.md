# 条件规则选择器功能修复 Spec

## Why
当前条件规则编辑器中的源属性选择器和目标值选择器存在功能问题：
1. 源属性选择器可能无法正确显示上游节点属性列表
2. 目标值选择器在切换到"节点属性"类型后，属性选择功能可能无法正常工作

这些问题导致用户无法完整配置条件规则，限制了条件判断节点的可用性。

## What Changes
- 修复源属性选择器的级联选择逻辑，确保正确显示和选择上游节点属性
- 修复目标值选择器的节点属性选择功能
- 优化 Popover 组件的交互体验
- 增加空状态提示和错误处理

## Impact
- Affected specs: condition-rule-config
- Affected code: `src/components/ConditionRuleEditor.vue`

## ADDED Requirements

### Requirement: 源属性选择器功能修复
系统 SHALL 确保源属性选择器能正确显示上游节点及其属性列表。

#### Scenario: 显示上游节点列表
- **WHEN** 用户点击源属性选择器时
- **THEN** 系统 SHALL 显示所有上游节点
- **AND** 每个节点 SHALL 显示其名称和输出类型标签

#### Scenario: 选择节点属性
- **WHEN** 用户选择一个节点后
- **THEN** 系统 SHALL 展开显示该节点的可用属性
- **AND** 用户可以选择"整个节点输出"或具体属性
- **AND** 选择后 SHALL 正确更新规则配置

#### Scenario: 无上游节点时的提示
- **WHEN** 当前节点没有上游连接时
- **THEN** 系统 SHALL 显示"暂无上游节点"提示
- **AND** 选择器 SHALL 处于禁用状态

### Requirement: 目标值选择器功能修复
系统 SHALL 确保目标值选择器能正确切换和选择节点属性。

#### Scenario: 切换到节点属性类型
- **WHEN** 用户将目标类型切换为"节点属性"时
- **THEN** 系统 SHALL 显示节点属性选择器
- **AND** 选择器 SHALL 正确显示上游节点列表

#### Scenario: 选择目标节点属性
- **WHEN** 用户点击目标属性选择器时
- **THEN** 系统 SHALL 显示与源属性选择器相同的级联选择界面
- **AND** 选择后 SHALL 正确更新规则配置

#### Scenario: 切换到固定值类型
- **WHEN** 用户将目标类型切换为"固定值"时
- **THEN** 系统 SHALL 显示固定值输入框
- **AND** 用户可以直接输入固定值

### Requirement: 级联选择器交互优化
系统 SHALL 提供流畅的级联选择器交互体验。

#### Scenario: 展开子级选项
- **WHEN** 用户点击有子选项的节点时
- **THEN** 系统 SHALL 展开显示子选项
- **AND** 显示"返回上一级"按钮

#### Scenario: 返回上一级
- **WHEN** 用户点击"返回上一级"按钮时
- **THEN** 系统 SHALL 返回上一级选项列表
- **AND** 清除当前选择状态

## MODIFIED Requirements

### Requirement: ConditionRuleEditor 组件优化
系统 SHALL 优化 ConditionRuleEditor 组件的选择器实现。

**变更内容**：
- 重构 SourceSelector 和 TargetSelector 组件，使用模板语法替代渲染函数
- 确保组件正确响应 props 变化
- 优化 Popover 的打开/关闭状态管理

## REMOVED Requirements

无移除的需求。
