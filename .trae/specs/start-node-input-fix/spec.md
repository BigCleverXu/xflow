# 开始节点输入变量传递修复 Spec

## Why
开始节点定义的输入变量（`inputVariables`）无法正确传递到结束节点。问题原因：
1. `workflow.service.ts` 从请求参数 `variables` 读取输入值并存入 `outputCache`
2. `start-node.executor.ts` 又从 `properties.inputVariables[i].value` 读取值（这是节点配置中的静态值，通常为空）
3. 两个地方的值来源不一致，导致开始节点输出为空，结束节点引用时获取不到值

## What Changes
- 修复开始节点执行器，优先使用 `inputData`（来自 `outputCache`）中的值
- 确保输入变量正确传递到后续节点

## Impact
- Affected specs: 工作流执行引擎
- Affected code:
  - `backend/src/modules/workflow/executors/nodes/start-node.executor.ts`
  - `backend/src/modules/workflow/workflow.service.ts`

## ADDED Requirements

### Requirement: 开始节点输入变量传递
开始节点 SHALL 正确传递请求参数中的输入变量到输出。

#### Scenario: 从请求参数获取输入变量
- **GIVEN** 请求参数包含 `{ "variables": { "url": "...", "path": 2, "b": false } }`
- **AND** 开始节点定义了 `inputVariables: [{ name: "url" }, { name: "path" }, { name: "b" }]`
- **WHEN** 执行开始节点
- **THEN** 输出应包含 `{ url: "...", path: 2, b: false }`

#### Scenario: 结束节点引用开始节点输出
- **GIVEN** 结束节点配置了 `outputVariables: [{ sourceNodeId: "start-node-default", sourceFieldPath: "url" }]`
- **WHEN** 执行结束节点
- **THEN** 应正确获取开始节点的 `url` 输出值

## MODIFIED Requirements

### Requirement: 开始节点执行器
修改 `start-node.executor.ts`：
1. 优先使用 `inputData`（来自 `outputCache`）中的值
2. 如果 `inputData` 中没有值，再从 `properties.inputVariables[i].value` 读取
3. 确保所有定义的输入变量都有输出

### Requirement: workflow.service.ts
修改 `workflow.service.ts`：
1. 确保开始节点的 `inputData` 包含已处理的输入变量
2. 或者在开始节点执行后，合并 `outputCache` 和执行结果

## REMOVED Requirements
无
