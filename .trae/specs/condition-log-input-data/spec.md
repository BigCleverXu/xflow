# 条件节点日志 inputData 格式优化 Spec

## Why
当前条件节点的执行日志中，`inputData` 记录的是 `{ condition: "1 条规则", result: true, payload: "" }` 格式，没有记录用户配置的规则中引用的节点属性值。用户无法从日志中看到条件判断具体使用了哪些节点属性的值。

## What Changes
- 修改条件节点（condition-logic）执行成功后日志中 `inputData` 的格式
- 从原有的 `{ condition, result, payload }` 格式改为 key-value 格式
- key 格式为 "xx节点的xx属性"，value 格式为比较目标的属性描述（"xx节点的xx属性" 或 "固定值"）
- 需要同时记录规则中的来源节点属性和目标节点属性（当 targetType 为 'node' 时）

## Impact
- Affected specs: 条件判断节点执行日志
- Affected code: `src/nodes/executors/index.ts` 中的 `executeConditionNode` 函数

## ADDED Requirements
### Requirement: 条件节点日志 inputData 格式优化
条件节点执行成功后，日志中 details.inputData 应记录规则中引用的节点属性信息

#### Scenario: 规则使用节点属性作为来源和目标
- **GIVEN** 条件规则配置为 sourceNodeId="nodeA", sourceFieldPath="data.name", targetType="node", targetNodeId="nodeB", targetFieldPath="data.value"
- **WHEN** 条件节点执行时
- **THEN** inputData 中应包含 `{ "nodeA节点的data.name属性": "nodeB节点的data.value属性" }`

#### Scenario: 规则使用节点属性作为来源，固定值作为目标
- **GIVEN** 条件规则配置为 sourceNodeId="nodeA", sourceFieldPath="data.name", targetType="fixed", fixedValue="someValue"
- **WHEN** 条件节点执行时
- **THEN** inputData 中应包含 `{ "nodeA节点的data.name属性": "固定值: someValue" }`

#### Scenario: 多规则场景
- **GIVEN** 条件规则包含多条规则
- **WHEN** 条件节点执行时
- **THEN** inputData 中应包含所有规则，格式为数组或合并的 key-value 对象

## MODIFIED Requirements
### Requirement: 条件节点日志记录
执行成功后，日志 details.inputData 的结构从：
```json
{
  "condition": "1 条规则",
  "result": true,
  "payload": ""
}
```
改为：
```json
[
  {
    "来源": "nodeA节点的data.name属性",
    "目标": "nodeB节点的data.value属性"
  }
]
```
或合并格式：
```json
{
  "nodeA节点的data.name属性": "nodeB节点的data.value属性",
  "nodeC节点的data.age属性": "固定值: 18"
}
```

## REMOVED Requirements
无
