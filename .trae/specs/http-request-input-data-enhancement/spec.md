# HTTP请求节点日志 inputData 增强 Spec

## Why
当前HTTP请求节点的执行日志中，`inputData` 仅记录了URL中引用的节点属性，但没有记录请求头（headers）和请求体参数（bodyParams）中引用的节点属性。用户无法从日志中看到HTTP请求具体使用了哪些上游节点的属性值，不便于调试和问题排查。

## What Changes
- 修改HTTP请求节点执行器的日志记录逻辑，为请求头参数和请求体参数增加类似URL的inputData记录功能
- 类似于条件判断节点的 `getConditionRuleInputData` 和开关节点的 `getSwitchRuleInputData` 函数
- 需要创建 `getHeadersInputData` 和 `getBodyParamsInputData` 函数

## Impact
- Affected specs: http-header-params-editor, http-body-params-selector, condition-log-input-data
- Affected code: `src/nodes/executors/index.ts` 中的 `executeHttpRequestNode` 函数

## ADDED Requirements
### Requirement: HTTP请求节点日志记录请求头参数引用
HTTP请求节点执行成功后，日志中 details.inputData 应包含请求头参数中引用的节点属性信息

#### Scenario: 请求头使用节点属性作为值
- **GIVEN** 请求头配置为 key="Authorization", valueType="node", sourceNodeId="nodeA", sourceFieldPath="data.token"
- **WHEN** HTTP请求节点执行时
- **THEN** inputData 中应包含请求头相关的引用信息

#### Scenario: 请求头使用固定值
- **GIVEN** 请求头配置为 key="Content-Type", valueType="fixed", fixedValue="application/json"
- **WHEN** HTTP请求节点执行时
- **THEN** inputData 中应包含该请求头信息（固定值）

### Requirement: HTTP请求节点日志记录请求体参数引用
HTTP请求节点执行成功后，日志中 details.inputData 应包含请求体参数中引用的节点属性信息

#### Scenario: 请求体参数使用节点属性作为值
- **GIVEN** 请求体参数配置为 key="username", valueType="node", sourceNodeId="nodeA", sourceFieldPath="data.name"
- **WHEN** HTTP请求节点执行时
- **THEN** inputData 中应包含请求体参数相关的引用信息

#### Scenario: 请求体参数使用固定值
- **GIVEN** 请求体参数配置为 key="type", valueType="fixed", fixedValue="test"
- **WHEN** HTTP请求节点执行时
- **THEN** inputData 中应包含该请求体参数信息（固定值）

### Requirement: 合并多种来源的inputData
日志 inputData 应合并URL、请求头、请求体参数三种来源的引用信息

#### Scenario: 多种参数类型同时配置
- **GIVEN** URL配置了节点引用，请求头配置了节点引用，请求体参数配置了节点引用
- **WHEN** HTTP请求节点执行时
- **THEN** inputData 中应包含所有三种来源的引用信息

## MODIFIED Requirements
### Requirement: HTTP请求节点日志 inputData 结构
执行成功后，日志 details.inputData 的结构从：
```json
[
  { "URL节点的data.url属性": "实际URL值" }
]
```
改为：
```json
[
  { "URL节点的data.url属性": "实际URL值" },
  { "请求头-Authorization": "nodeA节点的data.token属性" },
  { "请求体-username": "nodeB节点的data.name属性" }
]
```
或按类型分组：
```json
{
  "URL": [{ "nodeA的data.url属性": "实际值" }],
  "请求头": [{ "Authorization": "固定值: Bearer xxx" }],
  "请求体": [{ "username": "nodeB的data.name属性" }]
}
```

## REMOVED Requirements
无

## 后向兼容性
- 不配置请求头参数或请求体参数的工作流应继续正常工作
- 仅使用固定值的工作流应继续正常工作
