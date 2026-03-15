# 修复反序列化节点输出格式 Spec

## Why
反序列化节点在执行日志中记录的输出数据格式不正确，存在双重嵌套问题。当前格式为 `"outputData": { "outputData": {...} }`，正确格式应为 `"outputData": {...}`。这是因为 `logger.logSuccess` 调用时错误地将 `{ outputData: parsedValue }` 作为第一个参数传入，而 `logSuccess` 方法本身会将第一个参数作为 `outputData` 字段记录。

## What Changes
- 修复 `deserialize-node.executor.ts` 中 `logger.logSuccess` 的调用，直接传入 `parsedValue` 而非 `{ outputData: parsedValue }`

## Impact
- Affected specs: 反序列化节点执行日志输出
- Affected code:
  - `backend/src/modules/workflow/executors/nodes/deserialize-node.executor.ts`

## ADDED Requirements

### Requirement: 反序列化节点日志输出格式
反序列化节点执行器 SHALL 在日志中记录正确的输出数据格式，不应存在双重嵌套。

#### Scenario: 成功反序列化 JSON 对象
- **WHEN** 反序列化节点成功解析 JSON 字符串 `'{"id": 1, "title": "test"}'`
- **THEN** 日志中的 `outputData` 应为 `{ "id": 1, "title": "test" }`，而非 `{ "outputData": { "id": 1, "title": "test" } }`

#### Scenario: 成功反序列化 JSON 数组
- **WHEN** 反序列化节点成功解析 JSON 字符串 `'[1, 2, 3]'`
- **THEN** 日志中的 `outputData` 应为 `[1, 2, 3]`

#### Scenario: 成功反序列化基本类型
- **WHEN** 反序列化节点成功解析字符串 `'hello'` 或数字 `'123'`
- **THEN** 日志中的 `outputData` 应直接返回解析后的值

### Requirement: 下游节点数据访问
下游节点 SHALL 能够正确访问反序列化后的数据属性。

#### Scenario: 访问反序列化对象的属性
- **WHEN** 反序列化节点输出 `{ "id": 1, "name": "test" }`
- **THEN** 下游节点应能通过 `outputData.id` 和 `outputData.name` 访问属性值
