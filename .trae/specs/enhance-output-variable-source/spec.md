# 优化输出变量配置功能 Spec

## Why

结束节点的输出变量配置当前仅支持定义变量名称、类型和必填属性，缺少变量来源选择功能。用户无法直观地选择输出变量的值来源（上游节点字段或固定值），导致配置灵活性不足。而输入字段配置（InputNodeVariableItem）已实现了完整的变量来源选择功能，应参考其设计为输出变量配置添加相同的功能。

## What Changes

- 创建新的 `OutputVariableItem.vue` 组件，参考 `InputNodeVariableItem.vue` 实现变量来源选择功能
- 创建新的 `OutputVariablesEditor.vue` 组件，支持传入上游节点信息
- 修改 `NodeConfig.vue`，为结束节点传递上游节点信息到输出变量编辑器
- 保持与输入字段配置一致的界面交互逻辑和验证机制

## Impact

- Affected specs: 结束节点输出配置能力
- Affected code:
  - `src/components/OutputVariableItem.vue` (新建)
  - `src/components/OutputVariablesEditor.vue` (新建)
  - `src/components/NodeConfig.vue` (修改)
  - `src/components/InputVariablesEditor.vue` (结束节点不再使用)

## ADDED Requirements

### Requirement: 输出变量来源选择功能

结束节点的输出变量配置系统 SHALL 提供变量来源选择功能，允许用户为每个输出变量选择值来源。

#### Scenario: 选择上游节点输出作为变量来源

- **WHEN** 用户点击"选择值来源"按钮
- **THEN** 系统显示级联选择器，列出所有上游节点及其输出字段
- **WHEN** 用户选择某个上游节点的输出字段
- **THEN** 该变量与所选来源建立链接关系，显示来源信息

#### Scenario: 使用固定值作为变量来源

- **WHEN** 用户在级联选择器中选择"固定值"选项
- **THEN** 系统显示固定值输入框
- **WHEN** 用户输入固定值并确认
- **THEN** 该变量使用固定值作为来源

#### Scenario: 取消变量来源链接

- **WHEN** 用户点击已链接变量的"取消链接"按钮
- **THEN** 系统清除该变量的来源配置，恢复到未选择状态

### Requirement: 输出变量配置界面一致性

输出变量配置界面 SHALL 与输入字段配置界面保持交互逻辑和视觉风格一致。

#### Scenario: 界面元素一致性

- **WHEN** 用户查看输出变量配置界面
- **THEN** 界面应包含与输入字段配置相同的元素：变量名称输入框、类型选择器、必填/可选切换按钮、值来源选择器

#### Scenario: 交互行为一致性

- **WHEN** 用户操作输出变量的值来源选择器
- **THEN** 级联选择器的展开、导航、选择行为应与输入字段配置完全一致

### Requirement: 输出变量配置验证

系统 SHALL 对输出变量配置进行有效性验证。

#### Scenario: 类型匹配验证

- **WHEN** 用户选择上游节点字段作为变量来源
- **THEN** 系统应显示来源字段的数据类型标签
- **WHEN** 变量类型与来源类型不匹配时
- **THEN** 系统应提供视觉提示（可选功能，后续迭代）

#### Scenario: 必填变量验证

- **WHEN** 输出变量标记为必填
- **THEN** 系统应在界面上显示必填标识
