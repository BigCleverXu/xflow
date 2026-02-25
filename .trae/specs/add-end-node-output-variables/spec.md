# 结束节点输出变量配置功能 Spec

## Why
结束节点目前只支持简单的输出格式选择（json/text），无法定义具体的输出变量结构。用户需要能够配置结束节点的输出变量，以便明确工作流的最终输出格式，实现与开始节点输入变量配置的对称设计。

## What Changes
- 为结束节点添加输出变量配置功能
- 复用现有的 `InputVariable` 类型和 `InputVariablesEditor` 组件
- 修改结束节点执行器，根据配置的输出变量从上游节点数据中提取对应值

## Impact
- Affected specs: 无
- Affected code:
  - `src/components/NodeConfig.vue` - 添加结束节点的输出变量编辑器
  - `src/composables/useNodeConfig.ts` - 添加输出变量的状态管理
  - `src/nodes/executors/index.ts` - 修改 `executeEndNode` 执行器

## ADDED Requirements

### Requirement: 输出变量配置
结束节点 SHALL 提供输出变量配置功能，允许用户定义工作流的最终输出结构。

#### Scenario: 配置输出变量
- **WHEN** 用户双击结束节点打开配置面板
- **THEN** 显示输出变量编辑器，用户可以添加、编辑、删除输出变量

#### Scenario: 输出变量类型支持
- **WHEN** 用户配置输出变量
- **THEN** 支持选择数据类型（string、number、boolean、object、array 等）

#### Scenario: 输出变量来源选择
- **WHEN** 用户配置输出变量
- **THEN** 可以选择变量值的来源（上游节点输出或固定值）

### Requirement: 输出变量执行
结束节点执行器 SHALL 根据配置的输出变量从上下文中提取对应值。

#### Scenario: 执行时提取输出变量
- **WHEN** 工作流执行到结束节点
- **THEN** 根据配置的输出变量定义，从上游节点输出或固定值中提取数据，生成最终输出

#### Scenario: 输出变量缺失处理
- **WHEN** 配置的输出变量无法从上游节点获取值
- **THEN** 该变量输出为 `undefined`，不影响其他变量的输出
