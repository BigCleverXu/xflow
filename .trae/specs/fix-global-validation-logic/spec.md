# 全局校验逻辑修复 Spec

## Why
当存在一个对象类型的变量属性（记为"a"），该"a"属性内部包含名为"c"的子属性，同时在与"a"属性相同层级也存在一个名为"c"的属性时，系统错误地将这种合法结构判定为不允许。这是因为校验逻辑在检测重复属性名时，没有正确区分不同层级的属性，导致同一名称在不同层级中被错误地认为是冲突。

## What Changes
- 修改 `src/composables/useNodeConfig.ts` 中的 `findDuplicateVariableIds` 函数，使其只在同一层级内检测重复属性名
- 修改 `src/components/OutputVariablesEditor.vue` 中的 `duplicateVariableIds` 计算属性，使其只在同一层级内检测重复属性名
- 更新相关测试用例以验证修复效果

## Impact
- Affected specs: 变量属性校验系统
- Affected code: 
  - `src/composables/useNodeConfig.ts`
  - `src/components/OutputVariablesEditor.vue`
  - 相关测试文件

## ADDED Requirements

### Requirement: 层级化属性名重复检测
系统 SHALL 只在同一层级内检测属性名的重复，不同层级的同名属性 SHALL 被视为合法结构。

#### Scenario: 不同层级的同名属性应被允许
- **GIVEN** 一个对象类型的变量结构
- **WHEN** 该结构包含属性 "a"（对象类型）
- **AND** 属性 "a" 内部包含子属性 "c"
- **AND** 与属性 "a" 同层级也存在一个名为 "c" 的属性
- **THEN** 系统应允许这种结构存在，不报告重复错误

#### Scenario: 同一层级的同名属性应被拒绝
- **GIVEN** 一个变量列表
- **WHEN** 该列表中存在两个同名属性 "x"
- **THEN** 系统应报告重复错误

#### Scenario: 嵌套对象内的同名属性应被允许
- **GIVEN** 一个嵌套对象结构
- **WHEN** 父对象有属性 "name"
- **AND** 子对象也有属性 "name"
- **THEN** 系统应允许这种结构存在，不报告重复错误

## MODIFIED Requirements

### Requirement: 重复变量检测逻辑
`findDuplicateVariableIds` 函数 SHALL 采用层级化检测策略：
1. 在每个层级内独立检测同名属性
2. 递归检测子层级时，重置检测状态
3. 只将同一层级内的同名属性标记为重复

`OutputVariablesEditor.vue` 中的 `duplicateVariableIds` 计算属性 SHALL 采用相同的层级化检测策略。

## REMOVED Requirements
无
