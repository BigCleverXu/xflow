# 统一延迟节点 timeout 属性 Spec

## Why
当前延迟节点同时支持 `delay` 和 `timeout` 两个属性来定义延迟时间，这导致了概念混淆：
1. `timeout` 在其他节点类型中通常表示执行超时限制
2. 用户期望统一使用 `timeout` 属性来定义延迟时间
3. 多个属性并存增加了维护复杂度和用户困惑

## What Changes
- 前端：将延迟节点的属性定义从 `delay` 改为 `timeout`
- 后端：修改延迟节点执行器，仅使用 `timeout` 属性，忽略 `delay` 属性
- 测试：更新所有相关单元测试用例
- **BREAKING** 如果用户之前使用 `delay` 属性配置延迟时间，需要迁移到 `timeout` 属性

## Impact
- Affected specs: 工作流执行引擎、延迟节点执行器、前端节点配置
- Affected code: 
  - `backend/src/modules/workflow/executors/nodes/delay-node.executor.ts`
  - `backend/src/modules/workflow/executors/nodes/delay-node.executor.spec.ts`
  - `backend/src/modules/workflow/workflow.service.ts`
  - `src/nodes/executors/nodes/delayNode.ts`
  - `src/config/nodeConfigSchemas.ts`
  - `src/config/nodeUsageGuides.ts`

## ADDED Requirements

### Requirement: 统一使用 timeout 属性定义延迟时间
延迟节点 SHALL 仅使用 `timeout` 属性配置延迟时间，完全忽略 `delay` 属性。

#### Scenario: 使用 timeout 属性配置延迟
- **WHEN** 用户配置延迟节点 `timeout: 10, units: "seconds"`
- **THEN** 节点应延迟10秒后成功完成
- **AND** 日志消息应显示 `timeout` 属性值

#### Scenario: 忽略 delay 属性
- **WHEN** 用户配置延迟节点 `delay: 5, timeout: 10, units: "seconds"`
- **THEN** 节点应忽略 `delay` 属性，使用 `timeout: 10` 延迟10秒

#### Scenario: 默认值处理
- **WHEN** 用户未配置 `timeout` 属性
- **THEN** 节点应使用默认值 1000ms

### Requirement: 前端配置界面统一
前端节点配置界面 SHALL 仅显示 `timeout` 属性用于延迟时间配置。

#### Scenario: 延迟节点配置表单
- **WHEN** 用户打开延迟节点的配置面板
- **THEN** 应显示 `timeout` 字段标签为"延迟时间"
- **AND** 不应显示 `delay` 字段

## MODIFIED Requirements

### Requirement: 延迟节点执行器属性读取
延迟节点执行器 SHALL 仅读取 `timeout` 属性作为延迟时间：
1. `timeout` 属性（必需）
2. 默认值 1000ms（当 `timeout` 未配置时）

## REMOVED Requirements

### Requirement: delay 属性支持
**Reason**: 统一使用 `timeout` 属性，简化属性管理
**Migration**: 历史数据中包含 `delay` 属性的节点将被忽略，使用 `timeout` 属性或默认值
