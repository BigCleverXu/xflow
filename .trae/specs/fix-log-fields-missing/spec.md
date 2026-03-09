# 修复工作流执行日志字段缺失问题 Spec

## Why
当前 `workflow_execution_log` 表中多个字段（`operator_id`、`execution_time`、`source`、`trace_id`、`tags`、`instance_id`）存在数据缺失问题。根本原因是 `workflow.service.ts` 中的日志记录逻辑只传递了部分字段，没有完整填充所有必要字段，导致日志数据不完整，影响日志追踪和分析功能。

## What Changes
- 修改 `workflow.service.ts` 中的 `logExecution` 函数，传递完整的日志字段
- 修改 `executionLogService.create` 方法，支持自动填充缺失字段
- 在工作流执行开始时生成 `traceId` 并贯穿整个执行过程
- 在节点执行完成时计算并记录 `executionTime`
- 从执行上下文获取 `operatorId`（执行者ID）
- 设置 `source` 字段标识日志来源
- 传递 `instanceId` 到日志记录
- 添加默认 `tags` 标签

## Impact
- Affected specs: 工作流执行日志记录
- Affected code:
  - `backend/src/modules/workflow/workflow.service.ts`
  - `backend/src/modules/workflow-execution-log/workflow-execution-log.service.ts`

## ADDED Requirements

### Requirement: 日志字段完整填充
系统 SHALL 在创建工作流执行日志时，自动填充所有必要字段，确保日志数据完整性。

#### Scenario: 日志字段自动填充
- **WHEN** 创建工作流执行日志
- **THEN** 日志记录包含以下字段：
  - `operatorId`: 从执行上下文获取执行者ID
  - `executionTime`: 从节点执行开始和结束时间计算
  - `source`: 标识日志来源（如节点类型或系统模块）
  - `traceId`: 工作流执行级别的追踪ID
  - `tags`: 相关标签数组
  - `instanceId`: 工作流实例ID

### Requirement: 追踪ID生成和传递
系统 SHALL 在工作流执行开始时生成唯一的 `traceId`，并在整个执行过程中传递该ID到所有日志记录。

#### Scenario: 追踪ID生成
- **WHEN** 工作流开始执行
- **THEN** 系统生成唯一的 `traceId`
- **AND** 所有后续日志记录都使用相同的 `traceId`

### Requirement: 执行时间计算
系统 SHALL 在节点执行完成时计算执行耗时并记录到日志中。

#### Scenario: 执行时间记录
- **WHEN** 节点执行完成
- **THEN** 系统计算从开始到结束的耗时
- **AND** 将耗时记录到日志的 `executionTime` 字段

## MODIFIED Requirements
无

## REMOVED Requirements
无
