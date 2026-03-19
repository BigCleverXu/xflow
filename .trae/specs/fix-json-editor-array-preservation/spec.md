# JSON编辑器数组数据保存修复 Spec

## Why
当前 `BodyParamsEditor.vue` 中的 `updateJsonContent` 方法使用 `Object.entries(parsed)` 来遍历JSON数据，但这只能处理简单的键值对格式，无法正确处理以下情况：
1. 数组格式的数据（如 `"executorIds": ["{{nodeId}}"]`）被错误地转换为字符串
2. 空数组（如 `"executorIds": []`）被错误处理导致保存无反应

需要修改解析逻辑以支持完整的JSON数据结构，包括嵌套对象和数组。

## What Changes
- 修改 `BodyParamsEditor.vue` 中的 `updateJsonContent` 方法
- 增强JSON解析逻辑以支持数组类型值
- 确保 `executorIds: ["{{...}}"]` 格式能正确保存为数组结构
- 确保 `executorIds: []` 空数组能正确处理

## Impact
- Affected specs: integrate-json-editor-to-http-body
- Affected code: `src/components/http-params/BodyParamsEditor.vue`

## MODIFIED Requirements

### Requirement: JSON编辑器内容解析
`updateJsonContent` 方法应能正确处理所有JSON数据类型。

#### Scenario: 处理数组类型的值
- **WHEN** 用户输入 `"executorIds": ["{{b7029d1a-8da9-4281-b5fb-626f5a7ac841.outputData.result.unionid}}"]`
- **THEN** 系统应正确解析数组中的引用字符串
- **AND** 保存时保持数组结构而非转换为字符串

#### Scenario: 处理空数组
- **WHEN** 用户输入 `"executorIds": []`
- **THEN** 系统应正确解析为空数组
- **AND** 保存时应能正常反应，不应无反应

#### Scenario: 处理嵌套对象
- **WHEN** 用户输入嵌套的JSON对象
- **THEN** 系统应正确解析嵌套结构

### Requirement: 保留原有功能
修改不应影响其他已存在的功能。

#### Scenario: 原有表格编辑功能
- **WHEN** 用户使用表格编辑器（非JSON模式）
- **THEN** 功能应保持不变

#### Scenario: JSON模式下的简单键值对
- **WHEN** 用户输入简单的 `"key": "value"` 格式
- **THEN** 功能应保持不变
