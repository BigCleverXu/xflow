# HTTP请求节点JSON编辑器集成 Spec

## Why
当前HTTP请求节点的请求体配置使用表格形式编辑参数，但在选择JSON内容类型时，用户更习惯于直接编辑JSON文本而不是键值对表格。通过集成JsonEditorWithRef组件，可以提供更好的JSON编辑体验，支持语法高亮、自动补全和上游节点引用功能。

## What Changes
- 修改 `BodyParamsEditor.vue` 组件
- 当内容类型选择JSON时，显示 JsonEditorWithRef 组件替代表格编辑器
- 保留原有的表格编辑器用于其他内容类型（form-data、x-www-form-urlencoded）
- JsonEditorWithRef组件需要正确传递 lf 和 nodeId 参数

## Impact
- Affected specs: json-editor-with-upstream-ref
- Affected code:
  - 修改: `src/components/http-params/BodyParamsEditor.vue`

## ADDED Requirements

### Requirement: JSON内容类型编辑器切换
系统应根据选择的内容类型显示不同的编辑器。

#### Scenario: 选择JSON内容类型
- **WHEN** 用户在内容类型下拉框中选择 "JSON"
- **THEN** 应显示 JsonEditorWithRef 组件
- **AND** JsonEditorWithRef 应正确初始化并可编辑JSON内容
- **AND** JsonEditorWithRef 应显示上游节点引用按钮

#### Scenario: 选择其他内容类型
- **WHEN** 用户在内容类型下拉框中选择 "Form-Data" 或 "x-www-form-urlencoded"
- **THEN** 应显示原有的表格编辑器
- **AND** 表格编辑器应正常工作

#### Scenario: JSON编辑器内容同步
- **WHEN** 用户在JsonEditorWithRef中编辑内容
- **THEN** 内容变化应同步到父组件的 bodyParams
- **AND** 表格编辑器中应显示对应的参数（如果需要保持兼容）

### Requirement: JsonEditorWithRef集成
系统应正确集成JsonEditorWithRef组件。

#### Scenario: 组件属性传递
- **GIVEN** BodyParamsEditor接收到 lf 和 nodeId
- **WHEN** 内容类型选择JSON时
- **THEN** 应将 lf 和 nodeId 正确传递给 JsonEditorWithRef

#### Scenario: 内容双向绑定
- **GIVEN** 用户已在表格编辑器中配置了参数
- **WHEN** 切换到JSON内容类型时
- **THEN** 应将表格参数转换为JSON字符串并显示在编辑器中

#### Scenario: 编辑器内容变化
- **WHEN** 用户在JsonEditorWithRef中编辑JSON内容
- **THEN** 内容变化应同步到 bodyParams
- **AND** 如果JSON格式无效，应有适当的错误提示

### Requirement: 编辑器切换交互
系统应提供流畅的编辑器切换体验。

#### Scenario: 内容类型切换
- **WHEN** 用户切换内容类型
- **THEN** 编辑器类型应平滑切换
- **AND** 不应丢失已输入的内容

#### Scenario: 空内容处理
- **WHEN** bodyParams为空且选择JSON类型
- **THEN** JsonEditorWithRef应显示空对象 `{}` 作为初始内容
