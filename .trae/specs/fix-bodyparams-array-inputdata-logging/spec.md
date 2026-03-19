# 修复 bodyParams 数组引用 inputData 记录缺失 Spec

## Why
当前后端 `http-node.executor.ts` 在处理 bodyParams 中的数组类型值时，虽然能正确解析数组中的引用（如 `executorIds: ["{{b7029d1a...}}"]`），但 `inputData` 日志只记录了顶级字段的引用来源，没有递归记录数组内部元素的引用来源。

具体问题：
1. 对于 `"subject": "{{start-node-1773718649613.a.title}}"` 可以正确记录到 inputData
2. 对于 `"executorIds": ["{{b7029d1a...}}"]` 只记录了 executorIds 这个键，没有记录数组内每个元素的引用来源
3. 导致日志不完整，难以追踪数据来源

## What Changes
- 修改 `http-node.executor.ts` 中的 `resolveReferencesInValue` 函数
- 当解析数组或对象中的引用时，同时记录到 `urlVariableRefs` 数组中
- 确保 `inputData` 能完整记录所有嵌套引用的来源

## Impact
- Affected specs: fix-backend-bodyparams-array-resolve
- Affected code:
  - `backend/src/modules/workflow/executors/nodes/http-node.executor.ts`

## MODIFIED Requirements

### Requirement: 数组元素引用记录
系统应能记录数组中每个元素的引用来源。

#### Scenario: 处理包含引用的数组
- **WHEN** bodyParams 中有 `"executorIds": ["{{b7029d1a...}}"]`
- **THEN** 系统应将 `b7029d1a.outputData.result.unionid` 记录到 inputData
- **AND** 数组解析后的值应包含解析后的实际数据

#### Scenario: 处理嵌套对象的引用
- **WHEN** bodyParams 中有 `"data": {"name": "{{nodeId.field}}"}
- **THEN** 系统应将 `nodeId.field` 记录到 inputData

#### Scenario: 普通数组值
- **WHEN** bodyParams 中有 `"tags": ["a", "b", "c"]`
- **THEN** 无引用需要记录，保持原值

### Requirement: 保持向后兼容
修改不应影响其他已存在的功能。

#### Scenario: 原有简单引用处理
- **WHEN** bodyParams 中的简单字符串引用
- **THEN** 功能应保持不变
