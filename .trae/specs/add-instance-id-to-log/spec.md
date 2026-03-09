# 添加工作流实例ID字段到日志表 Spec

## Why
当前 `workflow_execution_log` 表缺少工作流实例ID字段，导致无法直接通过工作流实例ID查询日志数据。需要在日志表中添加 `instance_id` 字段，实现通过工作流实例ID参数获取分页日志数据的功能，提升日志查询的便捷性和业务关联性。

## What Changes
- 在 `workflow_execution_log` 数据表中添加 `instance_id` 字段（VARCHAR(32)）
- 创建数据库迁移文件以实现字段添加
- 后端实体 `WorkflowExecutionLog` 添加 `instanceId` 属性
- 后端 DTO `CreateWorkflowExecutionLogDto` 添加 `instanceId` 属性
- 后端服务层添加按 `instanceId` 分页查询日志的方法
- 后端控制器添加按 `instanceId` 查询日志的端点
- 前端 API 添加按 `instanceId` 查询日志的方法
- 前端日志 Store 添加 `fetchLogsByInstanceId` 方法
- 前端日志抽屉组件支持接收 `instanceId` 参数并实现分页查询

## Impact
- Affected specs: 日志查询功能
- Affected code:
  - `backend/src/migrations/` - 新增迁移文件
  - `backend/src/modules/workflow-execution-log/entities/workflow-execution-log.entity.ts`
  - `backend/src/modules/workflow-execution-log/dto/create-workflow-execution-log.dto.ts`
  - `backend/src/modules/workflow-execution-log/workflow-execution-log.service.ts`
  - `backend/src/modules/workflow-execution-log/workflow-execution-log.controller.ts`
  - `src/api/workflow-execution-log.ts`
  - `src/api/log.ts`
  - `src/stores/log.ts`
  - `src/components/LogDrawer.vue`
  - `src/components/LogPanel.vue`
  - `src/types/api/index.ts`

## ADDED Requirements

### Requirement: 数据库字段添加
系统 SHALL 在 `workflow_execution_log` 表中添加 `instance_id` 字段，字段类型为 VARCHAR(32)，允许为空，并添加索引以优化查询性能。

#### Scenario: 迁移执行成功
- **WHEN** 执行数据库迁移
- **THEN** `workflow_execution_log` 表包含新的 `instance_id` 字段
- **AND** 字段上有索引 `IDX_workflow_execution_log_instance_id`

### Requirement: 后端实体和DTO更新
系统 SHALL 在后端实体和DTO中添加 `instanceId` 属性，确保数据模型与数据库结构一致。

#### Scenario: 实体属性添加成功
- **WHEN** 查看 `WorkflowExecutionLog` 实体
- **THEN** 实体包含 `instanceId` 属性
- **AND** 属性映射到数据库 `instance_id` 字段

### Requirement: 后端服务层查询方法
系统 SHALL 提供按工作流实例ID分页查询日志的服务方法，支持分页参数和日志级别筛选。

#### Scenario: 按实例ID查询日志成功
- **WHEN** 调用 `findByInstanceId` 方法并传入有效的 `instanceId`
- **THEN** 返回该实例ID关联的分页日志数据
- **AND** 返回结果包含总数、当前页码和每页数量

### Requirement: 后端API端点
系统 SHALL 提供按工作流实例ID查询日志的REST API端点。

#### Scenario: API调用成功
- **WHEN** 请求 `GET /workflow-execution-log/instance/:instanceId`
- **THEN** 返回该实例ID关联的分页日志数据
- **AND** 响应状态码为 200

### Requirement: 前端API和Store方法
系统 SHALL 在前端提供按工作流实例ID查询日志的API方法和Store方法。

#### Scenario: 前端调用成功
- **WHEN** 前端调用 `fetchLogsByInstanceId` 方法
- **THEN** 日志数据从后端获取并存储到 Store 中

### Requirement: 日志抽屉组件参数支持
系统 SHALL 使日志抽屉组件能够接收工作流实例ID参数，并通过该参数获取分页日志数据。

#### Scenario: 抽屉组件接收参数
- **WHEN** 日志抽屉组件接收到 `instanceId` 参数
- **THEN** 组件使用该参数调用后端API获取日志数据
- **AND** 日志数据正确展示在抽屉组件中

#### Scenario: 分页查询
- **WHEN** 用户在日志抽屉中切换页码或更改每页数量
- **THEN** 组件重新调用API获取对应页的数据
- **AND** 正确更新日志展示

## MODIFIED Requirements
无

## REMOVED Requirements
无
