# 变量名重复检测功能 Spec

## Why
当前开始节点和结束节点的变量编辑器允许用户定义重复的变量名，这会导致数据冲突和运行时错误。需要在用户输入时检测并提示重复的变量名。

## What Changes
- 在 `InputVariablesEditor.vue` 中添加变量名重复检测逻辑
- 在 `OutputVariablesEditor.vue` 中添加变量名重复检测逻辑
- 在 `InputVariableItem.vue` 中显示重复变量名的错误提示
- 在 `OutputVariableItem.vue` 中显示重复变量名的错误提示
- 支持嵌套对象属性的重复检测（同一层级内的属性名不能重复）

## Impact
- Affected specs: 开始节点输入变量配置、结束节点输出变量配置
- Affected code:
  - `src/components/InputVariablesEditor.vue`
  - `src/components/OutputVariablesEditor.vue`
  - `src/components/InputVariableItem.vue`
  - `src/components/OutputVariableItem.vue`

## ADDED Requirements

### Requirement: 变量名重复检测
系统 SHALL 在用户定义变量名时检测是否存在重复的变量名。

#### Scenario: 检测到重复变量名
- **WHEN** 用户在开始节点或结束节点中输入一个已存在的变量名
- **THEN** 系统应在该变量输入框下方显示红色错误提示 "变量名已存在"
- **AND** 该变量输入框应显示红色边框以标识错误状态

#### Scenario: 检测到嵌套属性重复
- **WHEN** 用户在对象类型变量的子属性中输入一个同级已存在的属性名
- **THEN** 系统应在该属性输入框下方显示红色错误提示 "变量名已存在"

#### Scenario: 重复变量名被修正
- **WHEN** 用户将重复的变量名修改为唯一值
- **THEN** 系统应立即清除错误提示和红色边框

### Requirement: 重复变量名阻止保存
系统 SHALL 在存在重复变量名时阻止节点配置保存。

#### Scenario: 存在重复变量名时保存
- **WHEN** 用户尝试保存节点配置
- **AND** 存在重复的变量名
- **THEN** 系统应阻止保存操作
- **AND** 显示错误提示 "存在重复的变量名，请修正后再保存"
