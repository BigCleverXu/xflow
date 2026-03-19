# 后端解析 bodyParams 数组引用修复 Spec

## Why
当前后端 `http-node.executor.ts` 在处理 `bodyParams` 时，对于存储为 JSON 字符串的数组值（如 `executorIds: ["{{...}}"]`），只使用了 `param.fixedValue` 的字面值，而没有解析 JSON 字符串并处理其中的引用占位符。

具体问题：
1. 前端将 `executorIds: ["{{b7029d1a...}}"]` 存储为 `fixedValue: "[\"{{b7029d1a...}}\"]"`
2. 后端直接将这个字符串作为值使用，没有解析 JSON 也没有处理引用
3. 导致 `executorIds` 的值是一个包含未解析引用的字符串

## What Changes
- 修改 `http-node.executor.ts` 中的 bodyParams 处理逻辑
- 当 `fixedValue` 是 JSON 字符串（数组或对象）时，先解析 JSON
- 然后对解析后的值中的引用占位符进行递归解析

## Impact
- Affected specs: fix-json-editor-array-preservation
- Affected code:
  - `backend/src/modules/workflow/executors/nodes/http-node.executor.ts`

## MODIFIED Requirements

### Requirement: bodyParams 数组值引用解析
系统应能正确解析 bodyParams 中数组值的引用占位符。

#### Scenario: 处理数组值的引用
- **WHEN** bodyParams 中的 `fixedValue` 是 JSON 数组字符串，如 `"[\"{{b7029d1a...}}\"]"`
- **THEN** 系统应解析 JSON 字符串得到数组
- **AND** 系统应解析数组中的引用占位符

#### Scenario: 处理对象值的引用
- **WHEN** bodyParams 中的 `fixedValue` 是 JSON 对象字符串
- **THEN** 系统应解析 JSON 字符串得到对象
- **AND** 系统应递归解析对象中所有引用占位符

#### Scenario: 处理普通字符串值
- **WHEN** bodyParams 中的 `fixedValue` 是普通字符串
- **THEN** 系统应保持现有逻辑不变

### Requirement: 保持向后兼容
修改不应影响其他已存在的功能。

#### Scenario: 原有动态值处理
- **WHEN** bodyParam 有 `sourceNodeId` 配置
- **THEN** 功能应保持不变

#### Scenario: 原有普通固定值处理
- **WHEN** bodyParam 的 `fixedValue` 是普通字符串
- **THEN** 功能应保持不变
