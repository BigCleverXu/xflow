# 布尔类型运算符选项优化 Spec

## Why
当前条件判断节点和开关节点的运算符选项对所有数据类型都显示相同的选项，这对布尔类型来说不合理。布尔类型不需要"大于"、"小于"、"包含"等运算符，只需要"等于"、"不等于"、"为空"、"不为空"四个选项。

## What Changes
- 根据上游源属性的数据类型动态过滤运算符选项
- 布尔类型只显示：等于、不等于、为空、不为空
- 当选择"为空"或"不为空"运算符时，清空已选择的布尔目标值

## Impact
- Affected specs: 条件判断节点、开关节点
- Affected code:
  - `src/components/ConditionRuleEditor.vue` - 条件规则编辑器
  - `src/components/SwitchRuleEditor.vue` - 开关规则编辑器

## ADDED Requirements

### Requirement: 布尔类型运算符选项过滤
系统 SHALL 根据上游源属性的数据类型动态过滤可用的运算符选项。

#### Scenario: 布尔类型运算符选项
- **GIVEN** 用户选择了数据类型为布尔类型的上游属性
- **WHEN** 用户查看运算符下拉选项
- **THEN** 系统应仅显示以下四个运算符：
  | 运算符 | 中文显示 |
  |--------|----------|
  | EQ | 等于 |
  | NE | 不等于 |
  | IS_EMPTY | 为空 |
  | IS_NOT_EMPTY | 不为空 |

#### Scenario: 非布尔类型运算符选项
- **GIVEN** 用户选择了数据类型为非布尔类型的上游属性（如 string、number 等）
- **WHEN** 用户查看运算符下拉选项
- **THEN** 系统应显示所有运算符选项

#### Scenario: 未选择源属性时的运算符选项
- **GIVEN** 用户尚未选择上游源属性
- **WHEN** 用户查看运算符下拉选项
- **THEN** 系统应显示所有运算符选项（保持向后兼容）

### Requirement: 为空/不为空运算符清空目标值
系统 SHALL 在选择"为空"或"不为空"运算符时自动清空目标值。

#### Scenario: 选择为空/不为空运算符清空布尔值
- **GIVEN** 用户已选择布尔类型的上游属性
- **AND** 用户已选择目标值（如 true 或 false）
- **WHEN** 用户切换运算符为"为空"或"不为空"
- **THEN** 系统应清空目标值相关字段：
  - `targetNodeId`
  - `targetFieldPath`
  - `fixedValue`
- **AND** 目标值选择区域应显示"此运算符无需目标值"提示

#### Scenario: 从为空/不为空切换到等于/不等于
- **GIVEN** 用户已选择布尔类型的上游属性
- **AND** 当前运算符为"为空"或"不为空"
- **WHEN** 用户切换运算符为"等于"或"不等于"
- **THEN** 系统应允许用户选择布尔目标值（true 或 false）
