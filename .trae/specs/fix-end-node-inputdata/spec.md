# 结束节点执行日志 inputData 问题修复 Spec

## Why
当前结束节点在引用上游节点数据时，执行日志的 `inputData` 格式化使用了当前结束节点的名称，而非上游节点的名称。同时，`inputData` 包含了上游节点的所有数据，而非仅包含被引用的字段，导致日志信息不够精确。

## What Changes
- 修改结束节点执行器，根据 `outputVariables` 的引用关系构建精确的 `inputData`
- `inputData` 应仅包含被引用的字段，格式为 `{"上游节点名称.变量名": 对应值}`
- 更新相关单元测试以适配新格式

## Impact
- Affected specs: 结束节点执行器
- Affected code:
  - `backend/src/modules/workflow/executors/nodes/end-node.executor.ts`
  - `backend/src/modules/workflow/executors/nodes/end-node.executor.spec.ts`

## ADDED Requirements

### Requirement: inputData 精确格式化
系统应根据 `outputVariables` 的引用关系，精确构建 `inputData`。

#### Scenario: 引用上游节点特定字段
- **GIVEN** 结束节点定义了变量 `d` 引用 http 请求节点的 `data` 属性
- **WHEN** 记录执行日志时
- **THEN** `inputData` 应为 `{"http请求节点.d": http请求节点的data值}`

#### Scenario: 引用多个上游节点字段
- **GIVEN** 结束节点定义了变量 `d` 引用节点A的 `data` 属性，变量 `s` 引用节点B的 `status` 属性
- **WHEN** 记录执行日志时
- **THEN** `inputData` 应为 `{"节点A.d": 节点A的data值, "节点B.s": 节点B的status值}`

#### Scenario: 引用当前节点输入数据
- **GIVEN** 结束节点定义了变量引用当前节点的 `inputData`（无 `sourceNodeId`）
- **WHEN** 记录执行日志时
- **THEN** `inputData` 应为 `{"当前节点名称.变量名": 对应值}`

#### Scenario: 固定值输出变量
- **GIVEN** 结束节点定义了固定值输出变量
- **WHEN** 记录执行日志时
- **THEN** 该变量不应出现在 `inputData` 中

#### Scenario: 无引用变量
- **GIVEN** 结束节点未定义任何引用上游节点的变量
- **WHEN** 记录执行日志时
- **THEN** `inputData` 应为空对象 `{}`

## MODIFIED Requirements

### Requirement: 结束节点 inputData 构建
`executeEndNode` 应根据 `outputVariables` 的 `sourceNodeId` 和 `sourceFieldPath` 构建精确的 `inputData`。

#### Scenario: 获取上游节点名称
- **WHEN** 构建 `inputData` 时
- **THEN** 应从 `outputCache` 中获取上游节点的名称（通过 `nodeText` 或节点ID映射）

#### Scenario: 格式化键名
- **WHEN** 构建 `inputData` 的键名时
- **THEN** 使用格式 `{上游节点名称}.{变量名}`
