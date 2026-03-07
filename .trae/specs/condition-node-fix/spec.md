# 条件节点修复 Spec

## Why
条件节点的条件判断逻辑存在多个bug，导致不管什么条件都能通过。具体问题包括：属性名不匹配（conditionRules vs rules）、evaluateRule参数不匹配（使用field/value而非sourceFieldPath/fixedValue）、缺少对引用节点数据的解析。

## What Changes
- 修复 `executeConditionNode` 方法，正确读取 `conditionRules` 属性
- 修复 `evaluateRule` 方法，支持 `sourceFieldPath`、`fixedValue`、`targetType`、`sourceNodeId` 等属性
- 在条件判断时正确解析引用节点的数据，从 outputCache 获取前置节点的输出
- 支持不同的运算符（==, !=, >, <, >=, <=, contains 等）

## Impact
- Affected specs: 工作流执行引擎
- Affected code: [workflow.service.ts](file:///Users/jackxu/Desktop/code/vue/workflow/backend/src/modules/workflow/workflow.service.ts)

## MODIFIED Requirements
### Requirement: 条件节点执行
条件节点 SHALL 根据 conditionRules 中定义的规则进行条件判断，并根据判断结果返回 true 或 false。

#### Scenario: 固定值比较
- **GIVEN** 条件规则为 `sourceFieldPath: "path", operator: "==", fixedValue: "1", targetType: "fixed"`
- **WHEN** 节点的输入数据为 `{path: "1"}`
- **THEN** 返回结果 `{result: true}`

#### Scenario: 引用节点值比较
- **GIVEN** 条件规则为 `sourceFieldPath: "path", operator: "==", fixedValue: "1", targetType: "fixed", sourceNodeId: "start-node-default"`
- **AND** start-node-default 节点的输出为 `{path: "/test"}`
- **WHEN** 执行条件判断
- **THEN** 比较 start-node-default.path === "1"，返回 `{result: false}`
