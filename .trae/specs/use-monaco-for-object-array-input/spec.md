# 对象和数组类型使用 Monaco Editor 输入 Spec

## Why
当前对象和数组类型的输入变量使用普通 Textarea 输入，用户体验不佳。对于 JSON 数据的输入，使用 Monaco Editor 可以提供语法高亮、自动补全、格式化等功能，提升用户输入体验。同时，对象和数组类型的值本身就是完整的 JSON，不需要单独输入子属性的值。

## What Changes
- 对象和数组类型的输入变量使用 Monaco Editor 替代 Textarea
- 移除对象和数组类型变量的子属性输入区域显示

## Impact
- Affected specs: 输入变量填写弹窗
- Affected code:
  - `src/components/InputVariablesDialog.vue` - 输入变量弹窗组件

## MODIFIED Requirements

### Requirement: 对象和数组类型输入控件
对象和数组类型的输入变量 SHALL 使用 Monaco Editor 进行输入。

#### 原有行为
- 使用 Textarea 组件输入 JSON
- 显示子属性输入区域

#### 新行为
- 使用 Monaco Editor 组件输入 JSON（支持语法高亮）
- 不显示子属性输入区域（因为整个 JSON 就是变量的值）

### Requirement: 子属性显示逻辑
当变量类型为对象或数组时，SHALL 不显示子属性输入区域。

#### Scenario: 对象类型不显示子属性输入
- **WHEN** 变量类型为 Object
- **THEN** 不显示子属性输入区域，仅显示 Monaco Editor

#### Scenario: 其他类型正常显示
- **WHEN** 变量类型不是 Object 或 Array
- **THEN** 按原有逻辑显示输入控件
