# 修复结束节点 inputData 字段数据不一致问题 Spec

## Why

在工作流系统中发现一个数据不一致问题：当结束节点既未定义输出变量，也未引用节点属性时，`workflow_node_execution_log` 表中该结束节点的 `input_data` 字段仍然存在数值（来自上游节点的输出数据）。这违反了系统设计规范，因为结束节点在没有定义输出变量的情况下，`input_data` 字段应该为空对象。

## What Changes

- **修复数据不一致问题**：确保结束节点的 `input_data` 字段仅在定义了输出变量时才记录实际数据
- **统一日志记录逻辑**：使 `workflow_node_execution_log` 表中的 `input_data` 字段与节点执行器返回的日志数据保持一致
- **添加校验机制**：在结束节点执行器中添加更严格的校验，确保数据记录符合规范
- **编写测试用例**：验证修复效果，防止类似问题再次发生

## Impact

- **受影响的规范**：节点执行日志记录规范、结束节点执行规范
- **受影响的代码**：
  - `backend/src/modules/workflow/workflow.service.ts` - 工作流执行服务
  - `backend/src/modules/workflow/executors/nodes/end-node.executor.ts` - 结束节点执行器
  - `backend/src/modules/workflow-execution/entities/workflow-node-execution-log.entity.ts` - 节点执行日志实体
  - `backend/src/modules/workflow/executors/nodes/end-node.executor.spec.ts` - 结束节点执行器测试

## Root Cause Analysis

### 问题根源

在 `workflow.service.ts` 中，工作流引擎在执行节点时会为每个节点设置 `inputData`：

```typescript
const prevEdges = edges.filter((e: any) => e.targetNodeId === nodeId);
let inputData: any = {};

if (nodeType === 'start-node') {
  inputData = outputCache.get(nodeId) || {};
} else if (prevEdges.length > 0) {
  const sourceNode = nodeMap.get(prevEdges[0].sourceNodeId);
  if (sourceNode) {
    inputData = outputCache.get(sourceNode.id) || {};
  }
}
```

这导致结束节点的 `inputData` 总是被设置为上游节点的输出数据，即使结束节点没有定义任何输出变量。

### 日志记录不一致

在 `end-node.executor.ts` 中，节点执行器已经正确处理了日志中的 `inputData`：

```typescript
const hasOutputVariables =
  outputVariables &&
  Array.isArray(outputVariables) &&
  outputVariables.length > 0;
const logInputData = hasOutputVariables ? context.inputData : {};
```

但是，在 `workflow.service.ts` 中调用 `logNodeExecution` 时，传入的是原始的 `inputData`，而不是执行器返回的日志中的 `inputData`：

```typescript
await logNodeExecution(
  nodeId,
  nodeType,
  nodeText,
  NodeExecutionStatus.COMPLETED,
  nodeStartTime,
  nodeEndTime,
  inputData,  // 这里传入的是原始的 inputData，而不是执行器返回的日志中的 inputData
  executionResult.outputData,
);
```

这导致了数据不一致：节点执行器返回的日志中 `inputData` 为空对象，但数据库中记录的 `inputData` 却包含上游节点的数据。

## ADDED Requirements

### Requirement: 结束节点 inputData 字段记录规范

结束节点的 `input_data` 字段 SHALL 仅在以下情况下记录实际数据：
- 结束节点定义了输出变量（`outputVariables` 数组不为空）
- 输出变量引用了上游节点的数据或使用了固定值

当结束节点未定义输出变量或输出变量为空数组时，`input_data` 字段 SHALL 为空对象 `{}`。

#### Scenario: 结束节点有输出变量定义

- **WHEN** 结束节点定义了输出变量
- **THEN** `workflow_node_execution_log.input_data` 字段应记录上游节点传递给结束节点的完整数据

#### Scenario: 结束节点无输出变量定义

- **WHEN** 结束节点未定义输出变量或输出变量为空数组
- **THEN** `workflow_node_execution_log.input_data` 字段应为空对象 `{}`

#### Scenario: 结束节点仅有固定值输出变量

- **WHEN** 结束节点仅定义了固定值输出变量（未引用上游节点数据）
- **THEN** `workflow_node_execution_log.input_data` 字段应为空对象 `{}`

### Requirement: 日志记录数据一致性

节点执行日志记录 SHALL 使用节点执行器返回的日志数据，而不是工作流引擎传递给节点的原始数据。

#### Scenario: 使用执行器返回的日志数据

- **WHEN** 节点执行器返回包含 `inputData` 的日志详情
- **THEN** `workflow_node_execution_log.input_data` 字段应使用执行器返回的 `inputData`，而不是工作流引擎的原始 `inputData`

### Requirement: 数据校验机制

结束节点执行器 SHALL 在记录日志前校验数据的一致性，确保 `inputData` 字段的值符合系统设计规范。

#### Scenario: 校验 inputData 字段

- **WHEN** 结束节点执行器准备记录日志
- **THEN** 应校验 `inputData` 字段是否符合规范（有输出变量时记录数据，无输出变量时为空对象）

## MODIFIED Requirements

### Requirement: 工作流执行服务日志记录

工作流执行服务在记录节点执行日志时，SHALL 优先使用节点执行器返回的日志数据中的 `inputData` 字段（如果存在），而不是使用工作流引擎传递给节点的原始 `inputData`。

**修改前**：
```typescript
await logNodeExecution(
  nodeId,
  nodeType,
  nodeText,
  NodeExecutionStatus.COMPLETED,
  nodeStartTime,
  nodeEndTime,
  inputData,  // 使用原始 inputData
  executionResult.outputData,
);
```

**修改后**：
```typescript
const logInputData = executionResult.logs?.find(log => log.details?.inputData !== undefined)?.details?.inputData ?? inputData;
await logNodeExecution(
  nodeId,
  nodeType,
  nodeText,
  NodeExecutionStatus.COMPLETED,
  nodeStartTime,
  nodeEndTime,
  logInputData,  // 优先使用执行器返回的 inputData
  executionResult.outputData,
);
```

### Requirement: 结束节点执行器日志详情

结束节点执行器 SHALL 在日志详情中包含 `inputData` 字段，以便工作流执行服务能够获取正确的数据。

**修改前**：
```typescript
const details: NodeExecutionLogDetails = {
  nodeId: context.nodeId,
  nodeType: context.nodeType,
  executionStatus: 'completed',
  startTime: toTimestamp17(new Date(startTime)),
  duration,
  inputData: logInputData,
  outputData: outputData,
  traceId: context.traceId,
  outputFormat,
  outputVariables: outputVariables ? outputVariables.length : 0,
  typeConversions: conversionLogs.length > 0 ? conversionLogs : undefined,
};
```

**修改后**：
保持不变，但需要确保 `logInputData` 的值正确反映系统设计规范。

## REMOVED Requirements

无移除的需求。
