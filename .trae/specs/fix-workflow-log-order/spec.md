# 修复工作流执行日志顺序问题

## Why
当前工作流执行日志记录未按照节点实际执行顺序进行排序。当开始节点、请求节点和结束节点依次执行时，日志记录可能会因为时间戳精度问题导致顺序错乱，影响问题排查和流程追踪。

## What Changes
- 在 `workflow_execution_log` 表中添加 `sequence` 字段用于记录日志顺序
- 在创建日志时自动递增 sequence 编号
- 修改日志查询接口，按 sequence 字段排序以确保正确的执行顺序

## Impact
- Affected specs: 工作流执行日志记录与查询
- Affected code:
  - `backend/src/modules/workflow-execution-log/entities/workflow-execution-log.entity.ts`
  - `backend/src/modules/workflow-execution-log/workflow-execution-log.service.ts`
  - `backend/src/modules/workflow-execution-log/dto/create-workflow-execution-log.dto.ts`
  - `backend/src/migrations/` (新增迁移文件)
  - `backend/src/modules/workflow/workflow.service.ts`

## ADDED Requirements
### Requirement: 日志序列号功能
系统 SHALL 在创建工作流执行日志时自动分配递增的序列号，确保日志按实际执行顺序存储和查询。

#### Scenario: 正常工作流执行顺序
- **GIVEN** 工作流包含开始节点、请求节点和结束节点
- **WHEN** 工作流按 start-node → request-node → end-node 顺序执行
- **THEN** 查询日志时应按以下顺序返回：
  1. 工作流开始执行日志
  2. 节点 "开始" 开始执行
  3. 节点 "开始" 执行完成
  4. 节点 "请求" 开始执行
  5. 节点 "请求" 执行完成
  6. 节点 "结束" 开始执行
  7. 节点 "结束" 执行完成
  8. 工作流执行完成

## MODIFIED Requirements
### Requirement: 日志查询排序
日志查询接口 SHALL 支持按序列号排序，确保返回结果与实际执行顺序一致。

#### Scenario: 查询执行日志
- **WHEN** 调用获取工作流执行日志接口
- **THEN** 返回的日志列表应按 sequence 字段升序排列
