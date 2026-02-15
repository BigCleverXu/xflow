# 必填输入变量验证 Spec

## Why
当前工作流执行时，没有验证开始节点的必填输入变量是否有值。用户定义了必填变量但未填值时，工作流仍然可以执行通过，这违背了必填变量的设计初衷。

## What Changes
- 在工作流执行前，验证开始节点的必填输入变量是否有值
- 如果存在未填值的必填变量，阻止执行并显示错误提示
- 提供输入变量值的填写入口

## Impact
- Affected specs: 工作流执行器、开始节点执行逻辑
- Affected code:
  - `src/composables/useFlowExecutor.ts` - 工作流执行器
  - `src/nodes/executors/index.ts` - 开始节点执行器
  - `src/components/FlowEditor.vue` - 流程编辑器（可能需要添加输入变量填写弹窗）

## ADDED Requirements

### Requirement: 必填变量验证
系统 SHALL 在工作流执行前验证开始节点的必填输入变量。

#### Scenario: 必填变量未填值
- **WHEN** 用户尝试执行工作流
- **AND** 开始节点存在必填变量未填值
- **THEN** 系统阻止执行并显示错误提示，列出未填值的必填变量名称

#### Scenario: 所有必填变量已填值
- **WHEN** 用户尝试执行工作流
- **AND** 所有必填变量都已填值
- **THEN** 系统正常执行工作流

### Requirement: 输入变量值存储
系统 SHALL 提供输入变量值的存储机制。

#### Scenario: 存储变量值
- **WHEN** 用户填写输入变量的值
- **THEN** 系统将值存储在变量配置中

### Requirement: 执行前输入弹窗
系统 SHALL 在执行工作流时显示输入变量填写弹窗（如果存在必填变量）。

#### Scenario: 显示输入弹窗
- **WHEN** 用户点击运行按钮
- **AND** 开始节点存在输入变量（特别是必填变量）
- **THEN** 系统显示输入变量填写弹窗，让用户填写变量值

#### Scenario: 跳过弹窗
- **WHEN** 用户点击运行按钮
- **AND** 开始节点没有输入变量
- **THEN** 系统直接执行工作流

## MODIFIED Requirements

### Requirement: 开始节点执行器
开始节点执行器 SHALL 使用输入变量配置构建输出数据。

#### 原有行为
- 直接使用 `properties.data` 作为输出

#### 新行为
- 根据 `inputVariables` 配置构建输出对象
- 验证必填变量是否有值
