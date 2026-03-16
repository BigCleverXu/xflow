# 修复页面运行按钮执行时输入变量未记录问题

## Why

通过页面点击运行按钮执行工作流时，开始节点的传参没有写入 `workflow_execution` 的 `input_variables` 字段和 `workflow_node_execution_log` 的 `inputData` 字段，而通过实例ID执行工作流时这些数据都能正确记录。这导致两种执行方式的数据记录不一致，影响执行记录的完整性和可追溯性。

## What Changes

- 在 `executeWithProgress` 方法中，更新执行记录时添加 `inputVariables` 字段
- 在 `executeWithProgress` 方法中，调用 `logger.logWorkflowStart(variables)` 记录工作流启动日志

## Impact

- Affected specs: 工作流执行记录、节点执行日志
- Affected code:
  - `backend/src/modules/workflow/workflow.service.ts` - `executeWithProgress` 方法

## ADDED Requirements

无新增需求。

## MODIFIED Requirements

### Requirement: 工作流执行记录一致性

无论是通过实例ID执行还是通过页面运行按钮执行，系统都应正确记录输入变量到执行记录和节点日志中。

#### Scenario: 通过页面运行按钮执行工作流
- **WHEN** 用户在页面点击运行按钮执行工作流
- **AND** 开始节点定义了输入变量
- **THEN** 输入变量应写入 `workflow_execution.input_variables` 字段
- **AND** 输入变量应写入开始节点的 `workflow_node_execution_log.inputData` 字段

#### Scenario: 通过实例ID执行工作流
- **WHEN** 用户调用 `POST /workflow/instance/:instanceId/execute` 接口
- **AND** 开始节点定义了输入变量
- **THEN** 输入变量应写入 `workflow_execution.input_variables` 字段
- **AND** 输入变量应写入开始节点的 `workflow_node_execution_log.inputData` 字段

## REMOVED Requirements

无移除需求。

## 问题分析

### 两种执行方式的代码路径对比

**方式1：通过实例ID执行（API调用）**
```
workflow.controller.executeByInstanceId
  → workflow.service.execute
    → 创建 workflowExecution 时设置 inputVariables (第330行)
    → 调用 logger.logWorkflowStart(executeWorkflowDto.inputData) (第357行)
    → 执行节点并记录 inputData
```

**方式2：通过页面运行按钮**
```
useFlowExecutor.executeFlow
  → workflowExecutionApi.create (创建执行记录，传入 inputVariables)
  → workflowExecutionApi.start
    → workflow-execution.service.start
      → 发出 WorkflowExecutionEvent.EXECUTE 事件
        → workflow-execution.processor.handleExecuteEvent
          → workflow.service.executeWithProgress
            → ❌ 未更新 workflowExecution 的 inputVariables
            → ❌ 未调用 logger.logWorkflowStart(variables)
```

### 缺失的代码

在 `executeWithProgress` 方法中：
1. 执行记录在 `workflow-execution.service.create` 中创建时已包含 `inputVariables`，但后续 `executeWithProgress` 没有使用这些数据
2. 缺少 `logger.logWorkflowStart(variables)` 调用
3. 需要确保 `variables` 参数正确传递给日志记录和节点执行
