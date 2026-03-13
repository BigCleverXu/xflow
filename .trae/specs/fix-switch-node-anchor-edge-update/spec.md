# 修复开关节点锚点变化后连接线未更新 Spec

## Why
开关节点在添加条件后，锚点位置会重新计算并更新，但连接到这些锚点的连接线没有同步更新其起点/终点坐标，导致连接线与锚点位置不一致。

## What Changes
- 在 `handleSwitchNodeAnchorChanges` 函数中添加连接线位置更新逻辑
- 当锚点位置变化时，遍历所有连接到该节点的连接线，更新其起点/终点坐标

## Impact
- Affected code: `src/composables/useNodeConfig.ts`
- Affected feature: 开关节点的连接线管理

## ADDED Requirements

### Requirement: 锚点位置变化时更新连接线坐标
系统 SHALL 在开关节点锚点位置变化后，自动更新相关连接线的起点和终点坐标。

#### Scenario: 添加条件后连接线位置正确更新
- **WHEN** 用户为开关节点添加新的条件规则
- **THEN** 系统应重新计算锚点位置
- **AND** 连接到该节点的所有连接线应更新其起点/终点坐标为新锚点位置

#### Scenario: 删除条件后连接线正确处理
- **WHEN** 用户删除开关节点的条件规则
- **THEN** 系统应删除连接到已移除锚点的连接线
- **AND** 连接到剩余锚点的连接线应更新其坐标

#### Scenario: 节点高度变化时连接线同步更新
- **WHEN** 开关节点高度因条件变化而改变
- **THEN** 所有连接线的坐标应同步更新到新锚点位置
