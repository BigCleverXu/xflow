# 替换原生数字输入框为 NumberField 组件

## Why
当前项目中有3处使用原生 `<input type="number">` 的数字输入框，分散在 VariableField、ValueSourceSelector 和 NodeConfigFields 组件中。这些原生输入框缺乏统一的 UI 样式和交互体验，需要替换为基于 shadcn-vue 和 reka-ui 的 NumberField 组件，以提供更好的用户体验和一致的 UI 设计。

## What Changes
- [修改] VariableField.vue: 将 DataType.NUMBER 的 Input 替换为 NumberField 组件
- [修改] ValueSourceSelector.vue: 将 number 类型固定值的 Input 替换为 NumberField 组件
- [修改] NodeConfigFields.vue: 将 field.type === 'number' 的 Input 替换为 NumberField 组件
- [保持] RetryCountField.vue: 已正确使用 NumberField，无需修改

## Impact
- Affected specs: 无
- Affected code:
  - src/components/variables/VariableField.vue
  - src/components/selectors/ValueSourceSelector.vue
  - src/components/node-config/NodeConfigFields.vue

## ADDED Requirements
### Requirement: NumberField 组件集成
系统 SHALL 支持使用 NumberField、NumberFieldInput、NumberFieldDecrement 和 NumberFieldIncrement 组件替换所有原生数字输入框

#### Scenario: VariableField 数字类型替换
- **WHEN** 变量类型为 DataType.NUMBER
- **THEN** 使用 NumberField 组件替代原生 input，提供 NumberFieldDecrement 和 NumberFieldIncrement 按钮

#### Scenario: ValueSourceSelector 数字类型替换
- **WHEN** 值来源类型为固定值且数据类型为数字
- **THEN** 使用 NumberField 组件替代原生 input，提供 NumberFieldDecrement 和 NumberFieldIncrement 按钮

#### Scenario: NodeConfigFields 数字类型替换
- **WHEN** 配置字段类型为 'number'
- **THEN** 使用 NumberField 组件替代原生 input，提供 NumberFieldDecrement 和 NumberFieldIncrement 按钮
