# 修复节点连接动画显示异常问题 Spec

## Why
当单个源节点的出锚点同时连接两个或多个目标节点时，由于 `currentFlowingEdgeId` 使用单一字符串存储，导致连接线动画无法全部显示，仅能显示其中一条连接线。这是因为执行流程每次只启动一条边的动画，而后续的动画会覆盖或停止之前的动画。

## What Changes
- 修改 `useFlowExecutor.ts` 中的边动画管理逻辑，从单一 `currentFlowingEdgeId` 改为使用 `Set` 类型的 `currentFlowingEdgeIds` 来支持多条边同时动画
- 修改 `useFlowAnimation.ts` 中的 `startFlowAnimationBetweenNodes` 方法，支持批量启动同一源节点的所有出边的动画
- 更新相关的状态管理和清理逻辑，确保多条边能正确启动和停止动画

## Impact
- Affected specs: 流程执行动画显示
- Affected code: `src/composables/useFlowExecutor.ts`, `src/composables/useFlowAnimation.ts`

## ADDED Requirements
### Requirement: 多节点连接场景下所有连接线动画均能正常同步显示
当一个源节点的出锚点连接多个目标节点时，系统 SHALL 同时显示所有连接线的动画效果。

#### Scenario: 源节点连接到多个目标节点
- **GIVEN** 节点A的出锚点连接到节点B、节点C和节点D
- **WHEN** 执行流程从节点A流向节点B、C、D时
- **THEN** 所有从节点A出发的连接线动画应同时显示

#### Scenario: 执行过程中切换到新的目标节点
- **GIVEN** 当前动画正在显示从节点A到节点B的连接线
- **WHEN** 执行流程切换到从节点A到节点C的连接线时
- **THEN** 节点A到节点B的动画应该停止，节点A到节点C的动画应该开始（多条连接时都应显示）

## MODIFIED Requirements
### Requirement: 流程执行时的边动画管理
执行流程时，系统 SHALL 支持多条边同时进行动画显示。

#### Scenario: 批量启动多条边的动画
- **GIVEN** 一个源节点有多个出边连接到不同的目标节点
- **WHEN** 启动动画时
- **THEN** 所有连接的边动画应该同时启动并显示

## REMOVED Requirements
### Requirement: 单一边动画管理（已移除）
~~使用单一字符串 `currentFlowingEdgeId` 管理当前动画的边~~
**Reason**: 此实现无法支持多条边同时动画显示
**Migration**: 改用 `Set<string>` 类型的 `currentFlowingEdgeIds` 来管理多条边的动画
