# 修复延迟节点执行超时问题 Spec

## Why
当前延迟节点执行失败，错误信息为"执行超时 (10ms)"。根本原因是 `timeout` 属性被同时用于两个不同的目的：
1. 在延迟节点中作为延迟时间配置（用户期望10秒）
2. 在工作流服务中作为节点执行超时限制（被理解为10毫秒）

这导致节点在延迟执行前就被超时机制中断。

## What Changes
- 修改 `delay-node.executor.ts`，优先读取 `delay` 属性作为延迟时间，向后兼容 `timeout` 属性
- 确保延迟节点的延迟时间配置与节点执行超时机制解耦
- **BREAKING** 如果用户之前使用 `timeout` 属性配置延迟时间，需要迁移到 `delay` 属性

## Impact
- Affected specs: 工作流执行引擎、延迟节点执行器
- Affected code: 
  - `backend/src/modules/workflow/executors/nodes/delay-node.executor.ts`
  - `backend/src/modules/workflow/workflow.service.ts`（超时逻辑已正确，无需修改）

## ADDED Requirements

### Requirement: 延迟时间与执行超时分离
延迟节点 SHALL 使用独立的 `delay` 属性配置延迟时间，与节点执行超时 `timeout` 属性分离。

#### Scenario: 使用 delay 属性配置延迟
- **WHEN** 用户配置延迟节点 `delay: 10, units: "seconds"`
- **THEN** 节点应延迟10秒后成功完成
- **AND** 节点执行超时应使用默认值30000ms或用户配置的 `timeout` 值

#### Scenario: 向后兼容 timeout 属性
- **WHEN** 用户配置延迟节点 `timeout: 10, units: "seconds"` 且未配置 `delay`
- **THEN** 节点应延迟10秒后成功完成
- **AND** 发出警告日志提示用户迁移到 `delay` 属性

### Requirement: 节点执行超时机制
工作流服务 SHALL 使用 `timeout` 属性作为节点执行的最大等待时间，适用于所有节点类型。

#### Scenario: 延迟节点执行超时
- **WHEN** 延迟节点的延迟时间（如30秒）超过节点执行超时时间（如10秒）
- **THEN** 节点应因超时而失败
- **AND** 返回明确的错误信息

## MODIFIED Requirements

### Requirement: 延迟节点执行器属性读取顺序
延迟节点执行器 SHALL 按以下优先级读取延迟时间：
1. `delay` 属性（推荐）
2. `timeout` 属性（向后兼容，但发出警告）
3. 默认值 1000ms

## REMOVED Requirements
无
