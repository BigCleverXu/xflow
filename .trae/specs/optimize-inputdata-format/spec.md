# 执行日志 inputData 格式优化 Spec

## Why
当前执行日志中的 `inputData` 属性直接记录原始数据对象，无法清晰识别数据所属的节点及具体属性名称，导致日志可读性和可追溯性较差。

## What Changes
- 优化 `NodeExecutionLogger` 中 `inputData` 的记录格式
- 将 `inputData` 转换为结构化格式 `{"节点名称.属性名称": "属性值"}`
- 更新相关单元测试以适配新格式

## Impact
- Affected specs: 执行日志记录模块
- Affected code:
  - `backend/src/modules/workflow/executors/utils/node-execution-logger.ts`
  - `backend/src/modules/workflow/executors/utils/node-execution-logger.spec.ts`

## ADDED Requirements

### Requirement: inputData 结构化格式
系统应将 `inputData` 转换为包含节点标识和属性名称的结构化格式。

#### Scenario: 格式化 inputData
- **WHEN** 记录执行日志时
- **THEN** `inputData` 应转换为 `{"节点名称.属性名称": "属性值"}` 格式

#### Scenario: 多属性数据处理
- **WHEN** `inputData` 包含多个属性时
- **THEN** 每个属性应单独格式化为 `{"节点名称.属性名1": "值1", "节点名称.属性名2": "值2"}`

#### Scenario: 嵌套对象处理
- **WHEN** `inputData` 包含嵌套对象时
- **THEN** 应使用点号表示嵌套路径，如 `{"节点名称.父属性.子属性": "值"}`

#### Scenario: 空数据处理
- **WHEN** `inputData` 为空或未定义时
- **THEN** 应记录为空对象 `{}`

## MODIFIED Requirements

### Requirement: NodeExecutionLogger.buildDetails 方法
`buildDetails` 方法应使用新的格式化函数处理 `inputData`。

#### Scenario: 调用格式化函数
- **WHEN** 构建 `NodeExecutionLogDetails` 时
- **THEN** 使用 `formatInputData` 方法格式化 `inputData`
