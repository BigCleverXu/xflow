# 延迟节点修复 Spec

## Why
延迟节点存在两个严重问题：
1. 执行时报错"任务超时"，因为延迟时间与节点执行超时时间冲突
2. 时间单位设置无效，无论选择毫秒、秒还是分钟，都按毫秒执行

## What Changes
- 修复 `executeDelayNode` 执行器，正确处理 `units` 属性进行时间单位转换
- 修复节点执行超时逻辑，延迟节点应使用延迟时间 + 缓冲时间作为超时值

## Impact
- Affected code: 
  - `src/nodes/executors/index.ts` - executeDelayNode 函数
  - `src/composables/useFlowExecutor.ts` - 节点超时计算逻辑

## ADDED Requirements

### Requirement: 延迟节点时间单位转换
延迟节点 SHALL 根据 `units` 属性正确计算延迟时间：
- `milliseconds`: 直接使用 timeout 值（毫秒）
- `seconds`: timeout 值 × 1000（秒转毫秒）
- `minutes`: timeout 值 × 60000（分钟转毫秒）

#### Scenario: 延迟节点使用秒单位
- **WHEN** 用户设置延迟时间为 5 秒，单位为 seconds
- **THEN** 实际延迟时间为 5000 毫秒

#### Scenario: 延迟节点使用分钟单位
- **WHEN** 用户设置延迟时间为 2 分钟，单位为 minutes
- **THEN** 实际延迟时间为 120000 毫秒

### Requirement: 延迟节点超时处理
延迟节点的执行超时时间 SHALL 自动调整为延迟时间 + 缓冲时间（默认 5000ms），避免延迟执行被错误中断。

#### Scenario: 延迟节点执行不被超时中断
- **WHEN** 用户设置延迟时间为 10 秒
- **THEN** 节点执行超时时间应至少为 15000ms（延迟时间 + 5000ms 缓冲）
- **AND** 节点执行成功完成，不报超时错误
