# 修复单向数据流问题 Spec

## Why
在拆分 NodeConfig.vue 组件后，部分数据绑定存在单向数据流问题：
1. `NodeConfigFields.vue` 的 `nodeProperties` 更新方式不正确
2. `NodeNameField.vue` 的 vee-validate 状态与父组件同步存在问题
3. `OutputConfigSection.vue` 需要确保数据正确传递

## What Changes
- 修复 NodeConfig.vue 中 `handleUpdateNodeProperties` 的 ref 处理
- 修复 NodeNameField.vue 的双向绑定逻辑，确保 vee-validate 状态正确同步
- 确保 OutputConfigSection.vue 的 computed setter 正确触发父组件更新

## Impact
- Affected specs: 节点配置数据流
- Affected code:
  - `src/components/NodeConfig.vue`
  - `src/components/node-config/NodeNameField.vue`
  - `src/components/node-config/NodeConfigFields.vue`
  - `src/components/node-config/OutputConfigSection.vue`

## ADDED Requirements

### Requirement: 正确的单向数据流
系统 SHALL 确保所有子组件遵循 Vue 单向数据流原则：

#### Scenario: Props 向下传递
- **WHEN** 父组件数据变化时
- **THEN** 子组件通过 props 接收最新数据
- **AND** 子组件不直接修改 props

#### Scenario: Events 向上冒泡
- **WHEN** 子组件需要修改数据时
- **THEN** 子组件通过 emit 发送事件
- **AND** 父组件接收事件并更新数据源

### Requirement: NodeConfigFields 数据更新
系统 SHALL 正确处理 nodeProperties 的更新：

#### Scenario: 字段值更新
- **WHEN** 用户修改配置字段
- **THEN** NodeConfigFields emit `update:nodeProperties` 事件
- **AND** 父组件正确更新 `nodeProperties.value`

### Requirement: NodeNameField 双向绑定
系统 SHALL 确保 NodeNameField 的 v-model 正确工作：

#### Scenario: 用户输入节点名称
- **WHEN** 用户在 NodeNameField 中输入
- **THEN** 父组件的 nodeName ref 立即更新
- **AND** vee-validate 校验状态正确

#### Scenario: 父组件数据变化
- **WHEN** 父组件的 nodeName 被外部修改
- **THEN** NodeNameField 显示最新值
- **AND** vee-validate 状态同步更新

### Requirement: OutputConfigSection 双向绑定
系统 SHALL 确保 OutputConfigSection 的 v-model 正确工作：

#### Scenario: 输出数据类型更新
- **WHEN** 用户选择输出数据类型
- **THEN** 父组件的 outputDataType ref 立即更新

#### Scenario: 输出属性更新
- **WHEN** 用户编辑输出属性
- **THEN** 父组件的 outputProperties ref 立即更新

## MODIFIED Requirements

### Requirement: useNodeConfig 返回值处理
系统 SHALL 正确处理 useNodeConfig 返回的 ref：

- 在模板中使用时，Vue 会自动解包 ref
- 在 script 中需要使用 `.value` 访问和修改
- 子组件 emit 的值应直接赋值给 ref.value
