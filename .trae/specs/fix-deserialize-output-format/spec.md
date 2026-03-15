# 修复反序列化节点输出格式 Spec

## Why
反序列化节点在执行日志中记录的输出数据格式不正确，存在双重嵌套问题。当前格式为 `"outputData": { "outputData": {...} }`，正确格式应为 `"outputData": {...}`。

## What Changes
- 修复 `deserialize-node.executor.ts` 中的输出数据结构，移除不必要的嵌套包装

## Impact
- Affected specs: 反序列化节点执行输出
- Affected code:
  - `backend/src/modules/workflow/executors/nodes/deserialize-node.executor.ts`

## ADDED Requirements

### Requirement: 反序列化节点输出格式
反序列化节点执行器 SHALL 返回正确的输出数据格式，不应存在双重嵌套。

#### Scenario: 成功反序列化 JSON 对象
- **WHEN** 反序列化节点成功解析 JSON 字符串 `'{"id": 1, "title": "test"}'`
- **THEN** 输出数据格式应为 `{ "id": 1, "title": "test" }`，而非 `{ "outputData": { "id": 1, "title": "test" } }`

#### Scenario: 成功反序列化 JSON 数组
- **WHEN** 反序列化节点成功解析 JSON 字符串 `'[1, 2, 3]'`
- **THEN** 输出数据格式应为 `[1, 2, 3]`

#### Scenario: 成功反序列化基本类型
- **WHEN** 反序列化节点成功解析字符串 `'hello'` 或数字 `'123'`
- **THEN** 输出数据应直接返回解析后的值
