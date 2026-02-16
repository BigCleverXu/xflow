# 条件节点规则配置 Spec

## Why
当前条件判断节点 (`condition-logic`) 虽然已具备双输出端口（true/false），但缺少可视化的条件规则配置界面。用户无法通过图形界面配置条件判断逻辑，只能手动输入条件表达式字符串，这限制了配置的直观性和可维护性。

## What Changes
- 新增 `ConditionRuleEditor.vue` 组件，用于配置条件规则
- 定义 `ConditionRule` 类型接口，支持结构化的条件规则存储
- 支持从上游节点属性中选择源属性
- 提供条件运算符选择（大于、小于、等于、不等于、大于等于、小于等于）
- 支持目标值类型选择（节点属性或固定值）
- 修改 `NodeConfig.vue` 为条件节点集成规则编辑器

## Impact
- Affected specs: condition-node-dual-output
- Affected code:
  - `src/types/model/node.ts` - 新增 `ConditionRule` 类型
  - `src/components/ConditionRuleEditor.vue` - 新组件
  - `src/components/NodeConfig.vue` - 集成条件规则编辑器
  - `src/nodes/logic/index.ts` - 更新默认属性

## ADDED Requirements

### Requirement: 条件规则数据结构
系统 SHALL 提供结构化的条件规则数据类型，用于存储条件判断配置。

#### Scenario: 条件规则结构定义
- **WHEN** 系统定义条件规则类型时
- **THEN** 规则 SHALL 包含以下字段：
  - `id`: 规则唯一标识
  - `sourceNodeId`: 源节点ID
  - `sourceFieldPath`: 源属性路径
  - `operator`: 比较运算符
  - `targetType`: 目标值类型（'node' | 'fixed'）
  - `targetNodeId`: 目标节点ID（当 targetType 为 'node' 时）
  - `targetFieldPath`: 目标属性路径（当 targetType 为 'node' 时）
  - `fixedValue`: 固定值（当 targetType 为 'fixed' 时）

### Requirement: 源属性选择
系统 SHALL 允许用户从上游节点的可用属性列表中选择条件判断的源属性。

#### Scenario: 选择源节点
- **WHEN** 用户点击源属性选择器时
- **THEN** 系统 SHALL 显示所有上游节点列表
- **AND** 每个节点 SHALL 显示其名称和类型标识

#### Scenario: 选择源属性
- **WHEN** 用户选择一个上游节点后
- **THEN** 系统 SHALL 展开显示该节点的可用输出属性
- **AND** 支持嵌套对象属性的层级展示
- **AND** 用户选择属性后 SHALL 更新源属性路径

### Requirement: 条件运算符选择
系统 SHALL 提供条件运算符列表供用户选择。

#### Scenario: 运算符列表展示
- **WHEN** 用户配置条件规则时
- **THEN** 系统 SHALL 提供以下运算符选项：
  - 大于 (>)
  - 小于 (<)
  - 等于 (==)
  - 不等于 (!=)
  - 大于等于 (>=)
  - 小于等于 (<=)

#### Scenario: 运算符选择
- **WHEN** 用户选择一个运算符时
- **THEN** 系统 SHALL 更新条件规则的运算符字段
- **AND** 运算符 SHALL 以友好的中文标签显示

### Requirement: 目标值配置
系统 SHALL 支持两种目标值类型：节点属性和固定值。

#### Scenario: 选择目标值类型
- **WHEN** 用户配置目标值时
- **THEN** 系统 SHALL 提供两种选项：
  - 节点属性：从上游节点属性中选择
  - 固定值：直接输入具体数值

#### Scenario: 配置节点属性目标
- **WHEN** 用户选择"节点属性"类型时
- **THEN** 系统 SHALL 显示上游节点属性选择器
- **AND** 选择逻辑与源属性选择相同

#### Scenario: 配置固定值目标
- **WHEN** 用户选择"固定值"类型时
- **THEN** 系统 SHALL 显示输入框供用户输入固定值
- **AND** 支持 string、number、boolean 类型的值输入

### Requirement: 条件规则编辑器组件
系统 SHALL 提供独立的条件规则编辑器组件。

#### Scenario: 组件初始化
- **WHEN** 条件规则编辑器加载时
- **THEN** 组件 SHALL 显示当前已配置的条件规则
- **AND** 若无配置则显示默认空状态

#### Scenario: 添加条件规则
- **WHEN** 用户点击"添加规则"按钮时
- **THEN** 系统 SHALL 创建一条新的空条件规则
- **AND** 新规则 SHALL 自动进入编辑状态

#### Scenario: 删除条件规则
- **WHEN** 用户点击删除按钮时
- **THEN** 系统 SHALL 移除该条件规则
- **AND** 更新节点属性配置

#### Scenario: 规则预览
- **WHEN** 用户完成规则配置时
- **THEN** 系统 SHALL 以可读格式显示规则摘要
- **AND** 格式为：`源属性 [运算符] 目标值`

### Requirement: NodeConfig 集成
系统 SHALL 在 NodeConfig 组件中为条件节点集成规则编辑器。

#### Scenario: 条件节点配置面板
- **WHEN** 用户打开条件节点的配置面板时
- **THEN** 系统 SHALL 显示条件规则编辑器
- **AND** 替换原有的简单文本输入框

#### Scenario: 配置保存
- **WHEN** 用户保存条件节点配置时
- **THEN** 系统 SHALL 将条件规则数组存储到节点属性中
- **AND** 规则 SHALL 以结构化 JSON 格式存储

## MODIFIED Requirements

### Requirement: 条件节点默认属性（更新）
系统 SHALL 更新条件节点的默认属性以支持结构化规则。

**变更内容**：
- 新增 `conditionRules` 属性，类型为 `ConditionRule[]`
- 保留 `condition` 属性用于向后兼容
- 新增 `output` 属性默认值 'boolean'

## REMOVED Requirements

无移除的需求。
