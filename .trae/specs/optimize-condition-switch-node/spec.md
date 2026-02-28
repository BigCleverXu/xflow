# 优化条件判断节点和开关节点 Spec

## Why
当前条件判断节点和开关节点在用户体验方面存在以下问题：
1. 布尔类型值选择时存在无意义的"请选择"选项，且没有默认值
2. 切换运算符时，之前的目标值不会被清空，可能导致数据不一致
3. 运算符显示格式包含符号（如"等于 (==)"），对非技术用户不够友好

## What Changes
- 布尔类型下拉选择默认选中 `true`，移除"请选择"选项
- 运算符切换时自动清空目标值相关字段
- 运算符选项仅显示中文标签，移除符号显示

## Impact
- Affected specs: 条件判断节点、开关节点
- Affected code:
  - `src/components/ValueSourceSelector.vue` - 布尔值选择逻辑
  - `src/components/ConditionRuleEditor.vue` - 条件规则编辑器
  - `src/components/SwitchRuleEditor.vue` - 开关规则编辑器

## ADDED Requirements

### Requirement: 布尔类型默认值优化
系统 SHALL 在布尔类型值选择时提供更好的默认行为。

#### Scenario: 布尔类型首次选择
- **WHEN** 上游节点数据类型为布尔类型且用户切换到固定值输入模式
- **THEN** 系统应自动将默认值设置为 `true`
- **AND** 下拉选项仅包含 `true` 和 `false` 两个选项

#### Scenario: 布尔类型下拉选项
- **WHEN** 用户查看布尔类型的下拉选项
- **THEN** 不应显示"请选择"选项
- **AND** 应直接显示 `true` 和 `false` 选项

### Requirement: 运算符切换时清空目标值
系统 SHALL 在运算符切换时自动清空相关的目标值字段。

#### Scenario: 切换运算符清空目标值
- **WHEN** 用户切换条件规则的运算符
- **THEN** 系统应清空以下字段：
  - `targetNodeId`
  - `targetFieldPath`
  - `fixedValue`
- **AND** 保留 `targetType` 的默认值 `fixed`

### Requirement: 运算符中文显示
系统 SHALL 以纯中文方式显示运算符选项。

#### Scenario: 运算符选项显示
- **WHEN** 用户查看运算符下拉选项
- **THEN** 每个运算符应仅显示中文标签
- **AND** 不显示符号（如 ==, !=, > 等）

#### Scenario: 运算符映射关系
- **GIVEN** 以下运算符需要显示对应中文：
  | 运算符 | 中文显示 |
  |--------|----------|
  | GT | 大于 |
  | LT | 小于 |
  | EQ | 等于 |
  | NE | 不等于 |
  | GTE | 大于等于 |
  | LTE | 小于等于 |
  | CONTAINS | 包含 |
  | NOT_CONTAINS | 不包含 |
  | IS_EMPTY | 为空 |
  | IS_NOT_EMPTY | 不为空 |
