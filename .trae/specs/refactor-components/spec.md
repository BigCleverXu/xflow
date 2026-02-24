# 组件重构规范

## Why
FlowEditor.vue (554行) 和 NodeConfig.vue (704行) 组件过于臃肿，包含大量业务逻辑、配置数据和UI代码混合在一起，导致：
- 代码可读性和可维护性差
- 逻辑复用困难
- 单元测试困难
- 违反单一职责原则

## What Changes
- 提取 LogicFlow 初始化和事件处理逻辑到独立的 composable
- 提取节点库相关逻辑（图标、标签、颜色、过滤）到独立的 composable
- 提取节点配置 Schema 到独立的配置文件
- 提取节点使用指南到独立的数据文件
- 提取验证逻辑到独立的 composable
- 提取工具栏操作到独立的 composable
- 提取受保护节点和边验证逻辑到工具模块

## Impact
- Affected specs: FlowEditor.vue, NodeConfig.vue
- Affected code: 
  - `src/components/FlowEditor.vue`
  - `src/components/NodeConfig.vue`
  - `src/composables/` (新增多个文件)
  - `src/utils/` (新增工具函数)
  - `src/config/` (新增配置文件)

## ADDED Requirements

### Requirement: LogicFlow 初始化逻辑抽取
系统应将 LogicFlow 初始化、事件绑定和销毁逻辑抽取到 `useLogicFlow` composable 中。

#### Scenario: 初始化 LogicFlow 实例
- **WHEN** 组件挂载时
- **THEN** useLogicFlow 返回初始化好的 LogicFlow 实例和事件处理函数

#### Scenario: 清理 LogicFlow 实例
- **WHEN** 组件卸载时
- **THEN** 自动清理事件监听器和销毁实例

### Requirement: 节点库逻辑抽取
系统应将节点库相关逻辑抽取到 `useNodeLibrary` composable 中。

#### Scenario: 获取节点分类
- **WHEN** 组件需要显示节点库时
- **THEN** useNodeLibrary 返回分类列表、图标映射、标签映射和颜色映射

#### Scenario: 搜索过滤节点
- **WHEN** 用户输入搜索关键词时
- **THEN** 返回过滤后的节点分类列表

### Requirement: 节点配置 Schema 抽取
系统应将节点配置 Schema 抽取到独立的配置文件 `nodeConfigSchemas.ts` 中。

#### Scenario: 获取节点配置字段
- **WHEN** 需要渲染节点配置表单时
- **THEN** 从配置文件获取对应节点类型的配置字段定义

### Requirement: 节点使用指南抽取
系统应将节点使用指南抽取到独立的数据文件 `nodeUsageGuides.ts` 中。

#### Scenario: 显示节点帮助信息
- **WHEN** 用户点击节点帮助图标时
- **THEN** 从数据文件获取对应节点类型的使用指南文本

### Requirement: 验证逻辑抽取
系统应将验证逻辑抽取到 `useNodeValidation` composable 中。

#### Scenario: 验证节点名称
- **WHEN** 用户修改节点名称时
- **THEN** 实时验证并返回验证结果

#### Scenario: 验证节点属性
- **WHEN** 用户修改节点属性时
- **THEN** 实时验证必填字段并返回验证结果

### Requirement: 工具栏操作抽取
系统应将工具栏操作抽取到 `useFlowActions` composable 中。

#### Scenario: 执行保存操作
- **WHEN** 用户点击保存按钮时
- **THEN** 调用保存逻辑并更新状态

#### Scenario: 执行删除操作
- **WHEN** 用户点击删除按钮时
- **THEN** 检查受保护节点并执行删除

### Requirement: 受保护节点和边验证工具
系统应将受保护节点检查和边验证逻辑抽取到工具模块 `flowUtils.ts` 中。

#### Scenario: 检查受保护节点
- **WHEN** 需要判断节点是否可删除时
- **THEN** 调用工具函数返回判断结果

#### Scenario: 验证边连接
- **WHEN** 添加新边时
- **THEN** 调用工具函数验证数据类型兼容性

## MODIFIED Requirements

### Requirement: FlowEditor.vue 组件简化
FlowEditor.vue 组件应仅包含 UI 渲染逻辑和组件组合，业务逻辑通过 composables 引入。

### Requirement: NodeConfig.vue 组件简化
NodeConfig.vue 组件应仅包含 UI 渲染逻辑和表单交互，配置数据和验证逻辑通过外部模块引入。

## REMOVED Requirements
无
