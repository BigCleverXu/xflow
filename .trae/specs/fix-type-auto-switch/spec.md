# 类型自动切换功能修复 Spec

## Why
当用户从上游数据源中选择 OBJECT 或 ARRAY 类型的数据时，系统未能自动切换当前选择的数据类型。这是因为 `shouldConvertType` 函数在第7行直接返回 `false`，阻止了 OBJECT 和 ARRAY 类型的自动转换，导致用户体验不佳。

## What Changes
- 修改 `src/utils/typeConversion.ts` 中的 `shouldConvertType` 函数逻辑
- 更新相关测试用例以反映新的行为
- 更新 `OutputVariableItem.vue` 组件中的类型转换逻辑（如需要）

## Impact
- Affected specs: 类型转换系统
- Affected code: 
  - `src/utils/typeConversion.ts`
  - `src/utils/test/typeConversion.test.ts`
  - `src/components/OutputVariableItem.vue`
  - `src/components/test/OutputVariableItem.test.ts`

## ADDED Requirements

### Requirement: OBJECT 和 ARRAY 类型自动转换
当用户从上游数据源选择 OBJECT 或 ARRAY 类型的数据时，系统 SHALL 自动将当前变量的类型切换为对应的 OBJECT 或 ARRAY 类型。

#### Scenario: 选择 OBJECT 类型数据源时自动切换类型
- **WHEN** 用户当前变量类型为 STRING
- **AND** 用户选择了一个 OBJECT 类型的上游数据源
- **THEN** 系统应自动将变量类型切换为 OBJECT

#### Scenario: 选择 ARRAY 类型数据源时自动切换类型
- **WHEN** 用户当前变量类型为 NUMBER
- **AND** 用户选择了一个 ARRAY 类型的上游数据源
- **THEN** 系统应自动将变量类型切换为 ARRAY

#### Scenario: 从 OBJECT 类型切换到基本类型
- **WHEN** 用户当前变量类型为 OBJECT
- **AND** 用户选择了一个 STRING 类型的上游数据源
- **THEN** 系统应自动将变量类型切换为 STRING

#### Scenario: 类型相同时不转换
- **WHEN** 用户当前变量类型为 OBJECT
- **AND** 用户选择了一个 OBJECT 类型的上游数据源
- **THEN** 系统不应触发类型转换（类型保持不变）

## MODIFIED Requirements

### Requirement: 类型转换判断逻辑
`shouldConvertType` 函数 SHALL 支持以下类型转换场景：

1. 基本类型之间的相互转换（STRING ↔ NUMBER ↔ BOOLEAN）
2. 从基本类型转换到 OBJECT 或 ARRAY
3. 从 OBJECT 或 ARRAY 转换到基本类型
4. OBJECT 与 ARRAY 之间的相互转换

函数 SHALL 在以下情况下返回 `false`（不转换）：
1. 当前类型与源类型相同
2. 源类型为 ANY、NULL 或 UNDEFINED

## REMOVED Requirements
无
