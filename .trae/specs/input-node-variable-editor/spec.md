# 输入节点变量编辑器增强 Spec

## Why

当前非开始节点的输入字段选择器（`InputFieldSelector.vue`）只支持选择上游节点字段或输入固定值，无法像开始节点那样定义输入变量结构。用户需要：

- 在输入节点中添加变量定义功能（与开始节点交互一致）
- 变量值来源支持级联选择已连接的上游节点字段
- 同时保留固定值输入能力

## What Changes

- 重构 `InputFieldSelector.vue` 组件，支持变量定义和级联选择两种模式
- 扩展 `InputVariable` 类型，添加 `sourceNodeId` 和 `sourceFieldPath` 字段用于追踪数据来源
- 创建新的输入变量项组件，支持级联选择上游字段作为值来源

## Impact

- Affected specs: cascader-input-selector
- Affected code:
  - `src/components/InputFieldSelector.vue` - 输入字段选择器组件（重构）
  - `src/components/InputVariableItem.vue` - 输入变量项组件（扩展）
  - `src/types/model/node.ts` - 类型定义（扩展）

## ADDED Requirements

### Requirement: 输入节点变量定义

系统 SHALL 支持在非开始节点中定义输入变量，交互方式与开始节点一致。

#### Scenario: 添加输入变量

- **WHEN** 用户点击"添加变量"按钮时
- **THEN** 系统创建新的变量项
- **AND** 变量项包含名称输入框、类型选择器和值来源选择器

#### Scenario: 定义变量结构

- **WHEN** 用户编辑变量时
- **THEN** 可设置变量名称、数据类型、是否必填
- **AND** Object 类型变量支持添加嵌套子属性

### Requirement: 变量值来源级联选择

系统 SHALL 支持通过级联选择器选择变量值来源。

#### Scenario: 选择上游节点字段作为值来源

- **WHEN** 用户点击值来源选择器时
- **THEN** 系统显示级联下拉菜单
- **AND** 第一级显示所有已连接的上游节点
- **AND** 第二级显示选中节点的输出字段

#### Scenario: 输入固定值

- **WHEN** 用户选择"固定值"选项时
- **THEN** 系统显示固定值输入框
- **AND** 用户可输入任意值

#### Scenario: 清除值来源

- **WHEN** 用户点击清除按钮时
- **THEN** 系统清除当前变量的值来源设置

### Requirement: 变量项交互一致性

系统 SHALL 确保输入节点变量项与开始节点变量项交互一致。

#### Scenario: 变量项布局

- **WHEN** 显示变量项时
- **THEN** 使用与开始节点相同的卡片布局
- **AND** 第一行显示变量名称和删除按钮
- **AND** 第二行显示类型选择和必填标签
- **AND** 第三行显示值来源选择器（输入节点特有）

#### Scenario: 嵌套对象属性

- **WHEN** 变量类型为 Object 时
- **THEN** 显示"添加子属性"按钮
- **AND** 子属性同样支持值来源选择

## MODIFIED Requirements

### Requirement: InputVariable 类型扩展

系统 SHALL 扩展 `InputVariable` 类型以支持值来源追踪。

**变更内容**：

- 添加 `sourceNodeId` 字段：记录值来源节点 ID
- 添加 `sourceFieldPath` 字段：记录值来源字段路径
- 添加 `isFixedValue` 字段：标识是否为固定值
- 添加 `fixedValue` 字段：存储固定值内容

## REMOVED Requirements

无移除的需求。
