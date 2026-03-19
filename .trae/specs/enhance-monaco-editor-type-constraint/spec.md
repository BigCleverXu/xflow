# Monaco Editor 类型约束功能优化 Spec

## Why
当前 Monaco 编辑器在处理对象类型或数组类型时，仅使用通用的 JSON 模式，缺乏基于用户定义的类型约束能力。当用户在节点设置中定义类型为 `{a:string,b:number}` 时，编辑器无法验证输入内容是否符合类型定义，导致用户可能输入错误类型的数据（如输入 `{"a": 123, "b": "hello"}` 这样的无效数据）。这会影响数据质量和下游节点的处理。

## What Changes
- 为 MonacoEditor 组件添加 `schema` prop，支持 JSON Schema 格式的类型定义
- 为 JsonEditorWithRef 组件添加 `schema` prop 和 `enableSchemaValidation` 属性
- 实现基于 JSON Schema 的实时类型验证
- 添加编辑器内的错误标记和悬停提示
- 实现属性名的自动补全功能
- 添加类型感知的代码片段建议
- 创建类型验证工具函数

## Impact
- Affected specs: 无
- Affected code:
  - `src/components/ui/monaco-editor/MonacoEditor.vue` (添加 schema prop 和验证功能)
  - `src/components/ui/monaco-editor/JsonEditorWithRef.vue` (添加 schema prop 和 enableSchemaValidation 属性)
  - `src/components/ui/monaco-editor/editor-config.ts` (扩展配置支持 schema)
  - `src/components/ui/monaco-editor/completions.ts` (扩展补全功能)
  - `src/components/variables/VariableField.vue` (传入 schema 到 MonacoEditor)
  - `src/components/variables/InputVariablesDialog.vue` (处理嵌套变量类型定义)
  - `src/types/model/node.ts` (扩展 InputVariable 类型以支持嵌套结构)

## ADDED Requirements

### Requirement: Monaco Editor Schema 支持
MonacoEditor 组件 SHALL 支持通过 `schema` prop 接收 JSON Schema 类型定义。

#### Scenario: 传入简单对象 schema
- **WHEN** 父组件传入 schema 为 `{ "type": "object", "properties": { "name": { "type": "string" }, "age": { "type": "number" } } }`
- **THEN** 编辑器 SHALL 在编辑时提供基于该 schema 的验证和补全

#### Scenario: 传入嵌套对象 schema
- **WHEN** 父组件传入 schema 为 `{ "type": "object", "properties": { "user": { "type": "object", "properties": { "id": { "type": "string" }, "score": { "type": "number" } } } } }`
- **THEN** 编辑器 SHALL 支持嵌套对象的验证和补全

#### Scenario: 传入数组 schema
- **WHEN** 父组件传入 schema 为 `{ "type": "array", "items": { "type": "object", "properties": { "id": { "type": "string" } } } }`
- **THEN** 编辑器 SHALL 验证数组元素符合定义的类型

### Requirement: 实时类型验证
系统 SHALL 对用户输入进行实时类型验证，并提供清晰的错误反馈。

#### Scenario: 输入错误类型时显示错误标记
- **WHEN** 用户输入 `{ "a": 123, "b": "hello" }` 但 schema 定义 `a` 为 string，`b` 为 number
- **THEN** 编辑器 SHALL 在对应位置显示红色波浪线标记
- **AND** 编辑器 SHALL 在悬停时显示错误信息，如 `属性 "a" 期望类型为 string，实际为 number`

#### Scenario: 输入有效数据时不显示错误
- **WHEN** 用户输入 `{ "a": "hello", "b": 123 }` 且 schema 定义匹配
- **THEN** 编辑器 SHALL 不显示任何错误标记

#### Scenario: 输入空值时
- **WHEN** 用户未填写必填字段或输入空对象
- **THEN** 编辑器 SHALL 根据 schema 的 required 字段验证必填属性

### Requirement: 属性自动补全
系统 SHALL 提供基于 schema 的属性名和类型信息的自动补全。

#### Scenario: 输入属性名时触发补全
- **WHEN** 用户在对象内输入 `"a"`
- **THEN** 编辑器 SHALL 显示建议列表，包含 schema 中定义的属性名及其类型

#### Scenario: 显示类型信息
- **WHEN** 补全列表显示属性时
- **THEN** 应显示属性的类型信息，如 `"a: string"` 或 `"b: number"`

#### Scenario: 根据已有内容过滤补全
- **WHEN** 用户已输入部分属性名
- **THEN** 补全列表 SHALL 只显示匹配的建议项

### Requirement: 类型感知的代码片段
系统 SHALL 提供基于 schema 结构的代码片段建议。

#### Scenario: 输入空对象后触发代码片段
- **WHEN** 用户输入 `{}` 并将光标放置在对象内
- **THEN** 编辑器 SHALL 显示代码片段选项，如 `{"a": "", "b": 0}` (基于 schema 生成的示例)

#### Scenario: 输入空数组后触发代码片段
- **WHEN** 用户输入 `[]` 并将光标放置在数组内
- **THEN** 编辑器 SHALL 显示插入新数组元素的代码片段

### Requirement: VariableField 组件集成
VariableField 组件 SHALL 支持将嵌套变量结构转换为 JSON Schema 并传递给 MonacoEditor。

#### Scenario: 变量包含子属性时
- **WHEN** 变量的 `children` 属性包含嵌套的类型定义
- **THEN** VariableField SHALL 根据 children 递归生成 JSON Schema
- **AND** 将生成的 schema 传递给 MonacoEditor

#### Scenario: 动态类型推断
- **WHEN** 变量类型为 OBJECT 或 ARRAY 且包含 children
- **THEN** 系统 SHALL 从 children 的 type 属性推断具体的 JSON Schema

### Requirement: 错误状态同步
系统 SHALL 将编辑器的验证状态同步到 VariableField 组件。

#### Scenario: 显示验证错误
- **WHEN** MonacoEditor 检测到类型错误
- **THEN** VariableField SHALL 在编辑器下方显示红色错误提示
- **AND** 错误信息 SHALL 包含具体的验证失败原因

#### Scenario: 清除错误
- **WHEN** 用户修正错误使输入符合 schema
- **THEN** 错误提示 SHALL 立即消失
- **AND** 编辑器的错误标记 SHALL 被清除

## MODIFIED Requirements

### Requirement: MonacoEditor 组件接口
MonacoEditor 组件的接口将扩展以支持 schema 功能。

#### Scenario: 新增 schema prop
- **WHEN** 父组件传递 `schema` prop
- **THEN** 编辑器 SHALL 使用该 schema 进行验证和补全
- **AND** 如果未传递 schema，编辑器 SHALL 使用默认的 JSON 验证行为

### Requirement: JsonEditorWithRef 组件 Schema 支持
JsonEditorWithRef 组件 SHALL 支持通过 `schema` prop 接收 JSON Schema 类型定义，并通过 `enableSchemaValidation` 属性控制是否开启验证。

#### Scenario: 开启 schema 验证
- **WHEN** 父组件传入 `schema` prop 且 `enableSchemaValidation` 为 `true`
- **THEN** 编辑器 SHALL 启用基于该 schema 的验证和补全功能

#### Scenario: 关闭 schema 验证
- **WHEN** 父组件传入 `enableSchemaValidation` 为 `false`
- **THEN** 编辑器 SHALL 禁用 schema 验证功能，使用默认的 JSON 验证行为

#### Scenario: 默认行为
- **WHEN** 未传入 `enableSchemaValidation` 属性
- **THEN** 默认值应为 `true`（当传入 schema 时自动启用验证）

## REMOVED Requirements
无

## Technical Implementation Notes

### JSON Schema 验证
Monaco Editor 内置了 JSON Schema 验证支持，可以通过以下方式配置：
- 使用 `monaco.languages.json.jsonDefaults.setDiagnosticsOptions` 配置验证选项
- 设置 `validate: true` 和 `schemaValidation` 选项

### 自动补全扩展
需要扩展 `completions.ts` 文件：
- 实现 `CompletionItemProvider` 接口
- 根据当前光标位置和 schema 提供上下文感知的补全建议
- 包含属性名、类型信息和描述

### Schema 生成逻辑
VariableField 需要实现 `generateSchema` 函数：
- 将 `InputVariable.children` 递归转换为 JSON Schema
- 处理基本类型映射（STRING → string, NUMBER → number, BOOLEAN → boolean, 等）
- 处理嵌套对象和数组结构
