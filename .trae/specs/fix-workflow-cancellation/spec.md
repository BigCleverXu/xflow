# 工作流取消功能修复 Spec

## Why
当用户在前端点击取消按钮时，`workflow_execution` 表的状态没有被正确更新为 `cancelled`，后端执行引擎仍在继续执行并记录日志。这是因为后端执行引擎没有检查执行状态是否已被取消。

## What Changes
- 在 `workflow.service.ts` 的 `executeWithProgress` 方法中添加取消检查逻辑
- 在每个节点执行前检查执行状态是否为 `cancelled`
- 如果检测到取消状态，立即停止执行并记录取消日志
- 添加对应的单元测试

## Impact
- Affected specs: 工作流执行引擎
- Affected code:
  - `backend/src/modules/workflow/workflow.service.ts`
  - `backend/src/modules/workflow/workflow.service.spec.ts`

## ADDED Requirements

### Requirement: 执行取消检查
系统 SHALL 在工作流执行过程中检查执行状态，支持取消正在执行的工作流。

#### Scenario: 用户取消正在执行的工作流
- **WHEN** 用户点击取消按钮
- **THEN** 后端应将执行状态更新为 `cancelled`
- **AND** 执行引擎应在下一个节点执行前检测到取消状态
- **AND** 执行引擎应停止后续节点执行
- **AND** 执行日志应记录取消信息

#### Scenario: 执行被取消后日志不再记录
- **WHEN** 执行状态变为 `cancelled`
- **THEN** 后端不应再记录新的节点执行日志
- **AND** 执行应立即终止

### Requirement: 取消状态持久化
系统 SHALL 确保取消状态正确持久化到数据库。

#### Scenario: 取消状态正确保存
- **WHEN** 用户取消执行
- **THEN** `workflow_execution` 表的 `status` 字段应更新为 `cancelled`
- **AND** `endTime` 字段应被设置

## MODIFIED Requirements

### Requirement: 节点执行前检查
在 `executeWithProgress` 方法中，每个节点执行前 SHALL 检查执行状态。

#### Scenario: 检测到取消状态
- **WHEN** 执行引擎准备执行下一个节点
- **AND** 执行状态为 `cancelled`
- **THEN** 执行引擎应抛出取消异常
- **AND** 记录取消日志
