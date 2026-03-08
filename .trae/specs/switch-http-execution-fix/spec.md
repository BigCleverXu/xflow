# 开关节点和HTTP请求节点执行修复 Spec

## Why
当输入 `{ "variables": { "url": "...", "path": 2, "b": false } }` 时，开关节点无法正确选择分支，导致HTTP请求节点无法被正确调用。问题包括：
1. 开关节点的条件判断逻辑可能存在问题
2. HTTP请求节点的URL变量引用解析可能不正确
3. 条件判断节点的逻辑可能影响后续节点执行

## What Changes
- 修复开关节点执行器的类型转换和比较逻辑
- 修复HTTP请求节点的URL变量引用解析
- 确保变量正确传递到各个节点
- 添加详细的执行日志以便调试

## Impact
- Affected specs: 工作流执行引擎
- Affected code:
  - `backend/src/modules/workflow/executors/nodes/switch-node.executor.ts`
  - `backend/src/modules/workflow/executors/nodes/http-node.executor.ts`
  - `backend/src/modules/workflow/executors/nodes/condition-node.executor.ts`
  - `backend/src/modules/workflow/workflow.service.ts`

## ADDED Requirements

### Requirement: 开关节点类型转换
开关节点 SHALL 正确处理不同类型的数据比较，包括数字和字符串之间的转换。

#### Scenario: 数字与字符串比较
- **GIVEN** 源值是数字 `2`
- **AND** 目标值是字符串 `"2"`
- **WHEN** 使用 `==` 运算符比较
- **THEN** 应返回 `true`（类型转换后比较）

#### Scenario: 布尔值比较
- **GIVEN** 源值是布尔值 `false`
- **AND** 目标值是布尔值 `true`
- **WHEN** 使用 `==` 运算符比较
- **THEN** 应返回 `false`

### Requirement: HTTP请求节点URL解析
HTTP请求节点 SHALL 正确解析URL中的变量引用，包括多级路径引用。

#### Scenario: URL变量引用解析
- **GIVEN** URL模板是 `{{start-node-default.url}}/{{start-node-default.path}}`
- **AND** `start-node-default` 的输出是 `{ url: "https://api.example.com", path: 2 }`
- **WHEN** 解析URL
- **THEN** 应返回 `https://api.example.com/2`

### Requirement: 执行日志增强
系统 SHALL 在节点执行过程中记录详细的调试日志，包括变量值、比较结果等。

## MODIFIED Requirements

### Requirement: 开关节点执行器
修改 `switch-node.executor.ts`，增强类型转换和比较逻辑：
1. 支持宽松相等比较（`==`）时进行类型转换
2. 添加详细的执行日志
3. 正确处理 `sourceDataType` 属性

### Requirement: HTTP请求节点执行器
修改 `http-node.executor.ts`，确保URL变量引用正确解析：
1. 支持多个变量引用
2. 正确处理数字类型的变量值

### Requirement: 条件判断节点执行器
修改 `condition-node.executor.ts`，确保条件判断逻辑正确：
1. 正确处理 `>=` 等比较运算符
2. 正确处理数字类型的比较

## REMOVED Requirements
无
