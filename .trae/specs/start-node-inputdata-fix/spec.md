# 开始节点 inputData 传递修复 Spec

## Why

开始节点的 `inputData` 没有正确传递。问题原因：

1. `workflow.service.ts` 第 513-535 行：从 `executeWorkflowDto.variables` 读取输入值，存入 `outputCache.set(startNode.id, startOutput)`
2. 然后调用 `executeNode` 执行开始节点
3. 但在 `executeNode` 中（第 651-658 行），对于开始节点：
   - `prevEdges` 为空（因为开始节点没有前置节点）
   - 所以 `inputData` 被设置为空对象 `{}`
4. 开始节点执行器的 `context.inputData` 是空对象，而不是之前存入 `outputCache` 的值

## What Changes

- 修复 `workflow.service.ts` 中开始节点的 `inputData` 设置逻辑
- 确保开始节点能从 `outputCache` 获取已设置的输入变量

## Impact

- Affected specs: 工作流执行引擎
- Affected code: `backend/src/modules/workflow/workflow.service.ts`

## ADDED Requirements

### Requirement: 开始节点 inputData 传递

开始节点执行时 SHALL 正确获取已存入 `outputCache` 的输入变量。

#### Scenario: 从 outputCache 获取输入变量

- **GIVEN** 请求参数包含 `{ "variables": { "a": "1" } }`
- **AND** `outputCache.set(startNode.id, { a: "1" })` 已执行
- **WHEN** 执行开始节点
- **THEN** `inputData` 应为 `{ a: "1" }`，而不是空对象

## MODIFIED Requirements

### Requirement: workflow.service.ts executeNode

修改 `executeNode` 函数中开始节点的 `inputData` 设置逻辑：

1. 对于开始节点，从 `outputCache` 获取已设置的输入变量
2. 对于其他节点，保持原有逻辑（从前置节点获取）

## REMOVED Requirements

无
