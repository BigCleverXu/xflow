# 移除日志序列号字段并优化排序机制 Spec

## Why
当前系统使用 `sequence` 字段来维护日志顺序，增加了系统复杂度。由于日志时间戳已具备足够的精度（17位精确到毫秒），可以直接使用 `log_time` 字段进行排序，简化系统架构。

## What Changes
- 从 `workflow_execution_log` 表中移除 `sequence` 字段
- 移除 `WorkflowExecutionLogService` 中的序列号管理逻辑
- 修改所有日志查询方法，改用 `log_time` 降序排序
- 创建数据库迁移以删除 `sequence` 字段和相关索引

## Impact
- Affected specs: 工作流执行日志记录与查询
- Affected code:
  - `backend/src/modules/workflow-execution-log/entities/workflow-execution-log.entity.ts`
  - `backend/src/modules/workflow-execution-log/workflow-execution-log.service.ts`
  - `backend/src/modules/workflow-execution-log/dto/create-workflow-execution-log.dto.ts`
  - `backend/src/modules/workflow/workflow.service.ts`
  - `backend/src/migrations/` (新增迁移文件)

## ADDED Requirements

### Requirement: 日志时间戳排序
系统 SHALL 使用 `log_time` 字段作为唯一排序依据，以降序方式返回日志记录。

#### Scenario: 查询执行日志
- **WHEN** 调用获取工作流执行日志接口
- **THEN** 返回的日志列表应按 `log_time` 字段降序排列（最新日志在前）

#### Scenario: 时间戳相同的情况
- **GIVEN** 多条日志记录具有相同的 `log_time` 值
- **WHEN** 查询这些日志
- **THEN** 系统应使用日志 ID 作为次要排序键，确保排序结果稳定

#### Scenario: 大量日志查询
- **GIVEN** 工作流执行产生了大量日志记录
- **WHEN** 分页查询日志
- **THEN** 排序应正确工作，不因数据量增加而出现顺序错误

## REMOVED Requirements

### Requirement: 日志序列号功能
**Reason**: 序列号机制增加了系统复杂度，而高精度时间戳已能满足排序需求。
**Migration**: 
- 数据库迁移将删除 `sequence` 字段
- 现有日志数据将保留，仅移除序列号相关逻辑
- 查询排序改为使用 `log_time` 降序
