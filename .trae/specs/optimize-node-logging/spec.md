# 优化日志记录机制 Spec

## Why
当前节点执行日志机制存在冗余问题：每个节点执行时会产生多条日志记录（STARTED、COMPLETED/ERROR），导致日志数据量膨胀且不利于追踪节点执行结果。需要优化为每个节点执行完成后仅生成一条最终状态日志。

## What Changes
- 移除节点执行开始时（STARTED）的日志记录
- 仅保留节点执行完成后的最终状态日志（COMPLETED 或 ERROR）
- 确保日志内容包含节点标识、执行状态、执行时间戳等关键信息

## Impact
- Affected specs: 工作流执行日志模块
- Affected code:
  - `backend/src/modules/workflow/workflow.service.ts` - 主要修改点，包含 `execute` 和 `executeWithProgress` 方法中的日志记录逻辑

## ADDED Requirements

### Requirement: 节点执行日志精简
节点执行日志系统 SHALL 仅在节点执行完成后生成一条最终状态日志记录。

#### Scenario: 节点执行成功
- **WHEN** 节点执行成功完成
- **THEN** 系统应生成一条状态为 COMPLETED 的日志记录
- **AND** 日志内容应包含节点ID、节点类型、节点名称、执行状态、开始时间、结束时间、执行时长、输入数据、输出数据

#### Scenario: 节点执行失败
- **WHEN** 节点执行失败
- **THEN** 系统应生成一条状态为 ERROR 的日志记录
- **AND** 日志内容应包含节点ID、节点类型、节点名称、执行状态、开始时间、结束时间、执行时长、输入数据、错误信息

#### Scenario: 节点执行开始
- **WHEN** 节点开始执行
- **THEN** 系统不应生成 STARTED 状态的日志记录

## MODIFIED Requirements

### Requirement: 日志记录函数
`logNodeExecution` 函数 SHALL 仅在节点执行完成后被调用，不再在执行开始时调用。

**修改前**:
- 节点执行开始时调用 `logNodeExecution(..., NodeExecutionStatus.STARTED, ...)`
- 节点执行完成时调用 `logNodeExecution(..., NodeExecutionStatus.COMPLETED, ...)`
- 节点执行失败时调用 `logNodeExecution(..., NodeExecutionStatus.ERROR, ...)`

**修改后**:
- 节点执行开始时不调用 `logNodeExecution`
- 节点执行完成时调用 `logNodeExecution(..., NodeExecutionStatus.COMPLETED, ...)`
- 节点执行失败时调用 `logNodeExecution(..., NodeExecutionStatus.ERROR, ...)`

## REMOVED Requirements

### Requirement: 节点开始执行日志
**Reason**: 每个节点执行开始时生成的 STARTED 状态日志是中间日志，与最终执行结果日志重复，移除后不影响执行追踪能力。
**Migration**: 现有日志数据中的 STARTED 状态记录可保留，新执行不再生成此类日志。
