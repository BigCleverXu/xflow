# 修复版本发布数据库锁超时问题 Spec

## Why
在调用版本发布接口时，出现 `Lock wait timeout exceeded; try restarting transaction` 错误。这是因为 `publishVersion` 方法在事务中调用了 `statusHistoryService.create()`，但该方法使用了独立的数据库连接而非事务的 queryRunner.manager，导致外键关联表产生锁冲突。

## What Changes
- 修改 `WorkflowStatusHistoryService.create()` 方法，接受可选的 `EntityManager` 参数
- 当传入 `EntityManager` 时使用它执行数据库操作（事务内），否则使用默认 repository
- 更新 `WorkflowVersionService.publishVersion()` 传入 `queryRunner.manager`
- 更新 `WorkflowService.publish()` 传入 `queryRunner.manager`

## Impact
- Affected specs: 版本发布功能
- Affected code:
  - `backend/src/modules/workflow-status-history/workflow-status-history.service.ts`
  - `backend/src/modules/workflow-version/workflow-version.service.ts`
  - `backend/src/modules/workflow/workflow.service.ts`

## ADDED Requirements

### Requirement: 事务内数据库操作一致性
系统应确保在事务内执行的所有数据库操作使用同一个数据库连接（EntityManager），避免跨连接操作导致的锁冲突。

#### Scenario: 版本发布成功
- **WHEN** 用户调用版本发布接口
- **THEN** 系统应在同一事务内完成 workflow_version 状态更新、workflow 状态更新、workflow_status_history 记录创建
- **AND** 不应出现数据库锁超时错误

#### Scenario: 状态历史记录创建支持事务
- **WHEN** 调用 `WorkflowStatusHistoryService.create()` 方法
- **IF** 传入了 `EntityManager` 参数
- **THEN** 使用该 EntityManager 执行数据库操作
- **ELSE** 使用默认 repository 执行数据库操作
