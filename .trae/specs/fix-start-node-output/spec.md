# 修复开始节点输出字段识别 Spec

## Why
当前 `InputFieldSelector` 组件无法识别开始节点定义的输入变量（`inputVariables`）作为输出字段，导致下游节点无法选择开始节点定义的字段作为输入来源。

## What Changes
- 修改 `InputFieldSelector.vue` 组件，识别开始节点的 `inputVariables` 作为可选择的输出字段
- 开始节点的 `inputVariables` 应作为其输出字段供下游节点选择

## Impact
- Affected specs: 输入字段选择功能
- Affected code: `src/components/InputFieldSelector.vue`

## ADDED Requirements

### Requirement: 开始节点输出字段识别
系统 SHALL 识别开始节点的输入变量作为输出字段。

#### Scenario: 下游节点选择开始节点字段
- **WHEN** 开始节点定义了输入变量（`inputVariables`）
- **AND** 下游节点打开输入字段选择器
- **THEN** 系统显示开始节点的输入变量列表作为可选输出字段
- **AND** 用户可选择开始节点定义的任意输入变量

#### Scenario: 开始节点输出类型为对象
- **WHEN** 开始节点的输入变量类型为对象（包含 `children`）
- **THEN** 系统展开显示该对象的子属性
- **AND** 用户可选择对象整体或单个子属性
