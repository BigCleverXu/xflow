# 执行日志列表接口调整 Spec

## Why
执行详情页面中的执行日志表格当前使用分页接口获取数据，默认每页只返回10条记录（最大100条），导致日志数据不完整。需要调整为列表接口，一次性返回完整的执行日志数据，避免因分页导致的日志数据不完整或查看体验不佳的问题。

## What Changes
- 后端新增 `findAllByExecution` 方法，返回指定执行实例的所有日志（不分页）
- 后端 Controller 新增 `/execution/:executionId/all` 端点
- 前端 API 新增 `listAllExecutionLogs` 函数调用新端点
- 前端 ExecutionDetail.vue 调整为使用新的列表接口

## Impact
- Affected specs: 执行日志查询功能
- Affected code:
  - `backend/src/modules/workflow-execution-log/workflow-execution-log.service.ts`
  - `backend/src/modules/workflow-execution-log/workflow-execution-log.controller.ts`
  - `src/api/workflow-execution-log.ts`
  - `src/views/ExecutionDetail.vue`

## ADDED Requirements

### Requirement: 执行日志列表接口
系统应提供获取指定执行实例所有日志的列表接口，无需分页参数，一次性返回完整日志数据。

#### Scenario: 获取执行实例的所有日志
- **WHEN** 前端调用 `/workflow-execution-log/execution/:executionId/all` 接口
- **THEN** 系统返回该执行实例的所有日志记录，按日志时间倒序排列
- **AND** 返回格式为 `{ items: WorkflowExecutionLog[] }`，不包含分页信息

#### Scenario: 按日志级别筛选
- **WHEN** 前端调用列表接口并传入 `logLevel` 参数
- **THEN** 系统返回指定级别的日志记录

### Requirement: 前端执行详情页使用列表接口
执行详情页面的日志表格应调用列表接口获取完整日志数据。

#### Scenario: 页面加载获取日志
- **WHEN** 用户打开执行详情页面
- **THEN** 前端调用列表接口获取该执行实例的所有日志
- **AND** 日志表格完整展示所有日志记录

## MODIFIED Requirements
无

## REMOVED Requirements
无
