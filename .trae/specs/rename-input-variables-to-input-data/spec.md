# 重命名 workflow_execution 表 input_variables 列为 input_data

## Why

为保持命名一致性，需要将 `workflow_execution` 表中的 `input_variables` 列重命名为 `input_data`，与节点执行日志表 `workflow_node_execution_log` 中的 `input_data` 列命名保持一致，同时与 DTO 中的 `inputData` 字段命名对齐。

## What Changes

- **BREAKING**: 将 `workflow_execution` 表的 `input_variables` 列重命名为 `input_data`
- 创建数据库迁移脚本安全地重命名列并保留现有数据
- 更新 Prisma schema 定义
- 更新所有应用代码引用从 `inputVariables` 改为 `inputData`（仅限 workflow_execution 相关）
- 更新相关 DTO、Entity、Event 接口
- 更新前端 API 类型定义

## Impact

- Affected specs: 工作流执行记录、工作流执行事件
- Affected code:
  - `backend/prisma/schema.prisma` - Prisma schema 定义
  - `backend/src/modules/workflow-execution/entities/workflow-execution.entity.ts` - Entity 定义
  - `backend/src/modules/workflow-execution/dto/create-workflow-execution.dto.ts` - DTO 定义
  - `backend/src/modules/workflow-execution/events/workflow-execution.events.ts` - Event 接口
  - `backend/src/modules/workflow-execution/workflow-execution.service.ts` - Service 层
  - `backend/src/modules/workflow/workflow.service.ts` - Service 层
  - `backend/src/modules/workflow-execution/workflow-execution.processor.ts` - Processor
  - `src/types/api/index.ts` - 前端 API 类型
  - `src/composables/useFlowExecutor.ts` - 前端执行器

## ADDED Requirements

无新增需求。

## MODIFIED Requirements

### Requirement: workflow_execution 表列命名一致性

`workflow_execution` 表中存储输入数据的列应命名为 `input_data`，与 `workflow_node_execution_log.input_data` 保持一致。

#### Scenario: 数据库迁移
- **WHEN** 执行数据库迁移脚本
- **THEN** `input_variables` 列应安全重命名为 `input_data`
- **AND** 现有数据应完整保留

#### Scenario: API 响应
- **WHEN** 查询工作流执行记录
- **THEN** 响应中应使用 `inputData` 字段名（JSON 序列化）

## REMOVED Requirements

### Requirement: 使用 input_variables 列名

**Reason**: 命名不一致，改为 `input_data` 与其他表和 DTO 保持一致
**Migration**: 数据库迁移脚本自动处理列重命名

## 注意事项

### 不需要修改的 inputVariables

以下 `inputVariables` 是开始节点配置的一部分，**不需要修改**：
- `startNode.properties.inputVariables` - 开始节点的输入变量定义配置
- `workflow.service.ts` 中的 `inputVariables` 变量（引用节点配置）
- 前端组件中的 `inputVariables`（引用节点配置）

### 需要修改的 inputVariables

以下 `inputVariables` 与 `workflow_execution` 表相关，**需要修改**：
- `workflow_execution.input_variables` 列 → `input_data`
- `CreateWorkflowExecutionDto.inputVariables` → `inputData`
- `WorkflowExecution.inputVariables` (Entity) → `inputData`
- `ExecuteWorkflowEventData.inputVariables` → `inputData`
- 前端 `useFlowExecutor.ts` 中创建执行记录时的 `inputVariables` 参数
