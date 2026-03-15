# 修复反序列化节点输出数据结构 Spec

## Why
反序列化节点的输出数据结构与前端属性选择器的期望不匹配。前端属性选择器生成的路径是 `outputData.id`，但后端输出的是 `{ id: 1, title: "test" }`，没有 `outputData` 包装层，导致下游节点无法正确获取属性值。

## What Changes
- 修改 `deserialize-node.executor.ts` 中的输出数据结构，将解析后的值包装在 `outputData` 属性下

## Impact
- Affected specs: 反序列化节点输出数据结构
- Affected code:
  - `backend/src/modules/workflow/executors/nodes/deserialize-node.executor.ts`

## ADDED Requirements

### Requirement: 反序列化节点输出数据结构
反序列化节点执行器 SHALL 将解析后的数据包装在 `outputData` 属性下，以匹配前端属性选择器的路径格式。

#### Scenario: 成功反序列化 JSON 对象
- **WHEN** 反序列化节点成功解析 JSON 字符串 `'{"id": 1, "title": "test"}'`
- **THEN** 输出数据应为 `{ "outputData": { "id": 1, "title": "test" } }`

#### Scenario: 下游节点访问属性
- **WHEN** 用户在前端选择 `outputData.id` 作为下游节点的输入
- **THEN** 应能正确获取到值 `1`

#### Scenario: 成功反序列化 JSON 数组
- **WHEN** 反序列化节点成功解析 JSON 字符串 `'[1, 2, 3]'`
- **THEN** 输出数据应为 `{ "outputData": [1, 2, 3] }`

#### Scenario: 成功反序列化基本类型
- **WHEN** 反序列化节点成功解析字符串 `'hello'`
- **THEN** 输出数据应为 `{ "outputData": "hello" }`
