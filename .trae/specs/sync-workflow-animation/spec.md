# 工作流执行动画同步 Spec

## Why
当前系统存在页面渲染工作流执行顺序与后端服务执行过程不同步的问题。后端只返回当前执行节点ID，前端无法准确判断执行路径，导致连接线动画无法正确反映节点间的执行顺序。

## What Changes
- 后端 `ExecutionProgressDto` 增加 `previousNodeId` 字段，记录上一个执行的节点ID
- 后端执行服务在更新进度时记录并返回 `previousNodeId`
- 前端使用后端返回的 `previousNodeId` 精确控制连接线动画，移除推断逻辑

## Impact
- Affected specs: 工作流执行进度API、前端执行器动画逻辑
- Affected code: 
  - `backend/src/modules/workflow-execution/dto/execution-progress.dto.ts`
  - `backend/src/modules/workflow-execution/workflow-execution.service.ts`
  - `backend/src/modules/workflow/workflow.service.ts`
  - `src/types/api/index.ts`
  - `src/composables/useFlowExecutor.ts`

## ADDED Requirements

### Requirement: 后端返回执行路径信息
后端执行进度API SHALL 返回 `previousNodeId` 字段，用于标识上一个执行的节点ID。

#### Scenario: 节点执行进度更新
- **WHEN** 后端执行工作流并更新进度时
- **THEN** 后端记录并返回当前节点ID和上一个执行节点ID

#### Scenario: 首个节点执行
- **WHEN** 执行开始节点（start-node）时
- **THEN** `previousNodeId` 为 null 或 undefined

### Requirement: 前端精确同步动画
前端 SHALL 使用后端返回的 `previousNodeId` 精确控制连接线动画。

#### Scenario: 连接线动画显示
- **WHEN** 后端返回 `previousNodeId` 和 `currentNodeId`
- **THEN** 前端在 `previousNodeId` 和 `currentNodeId` 之间的连接线上显示流动动画

#### Scenario: 执行路径可视化
- **WHEN** 后端从节点A执行到节点B
- **THEN** 前端准确显示从节点A到节点B的连接线动画

## MODIFIED Requirements

### Requirement: ExecutionProgressDto 扩展
在 `ExecutionProgressDto` 中增加以下字段：
- `previousNodeId?: string` - 上一个执行的节点ID（可选）

### Requirement: 前端动画逻辑简化
移除 `useFlowExecutor.ts` 中推断 `previousNodeId` 的复杂逻辑，直接使用后端返回的值：
- 移除基于 `executedNodeIds` 推断源节点的逻辑
- 移除基于边查找源节点的逻辑
- 使用后端返回的 `previousNodeId` 直接控制动画

## REMOVED Requirements
无移除的需求。
