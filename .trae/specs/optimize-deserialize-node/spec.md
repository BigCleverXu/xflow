# 反序列化节点优化 Spec

## Why
反序列化节点存在两个问题：1) 显示了两个"输出类型"标题造成UI重复；2) 输入数据的引用属性选择器未过滤类型，但引用属性只允许字符串类型，需要添加类型过滤。

## What Changes
- 移除 `OutputTypeEditor.vue` 组件内部的标题显示，由父组件 `NodeConfigFields.vue` 统一管理标题
- 为 `ValueSourceSelector.vue` 组件添加 `allowedDataTypes` 属性，支持过滤可选的数据类型
- 在 `nodeConfigSchemas.ts` 中为 `deserialize-node` 的 `inputValue` 字段配置只允许字符串类型

## Impact
- Affected specs: 反序列化节点配置、值来源选择器组件
- Affected code:
  - `src/components/OutputTypeEditor.vue`
  - `src/components/ValueSourceSelector.vue`
  - `src/components/node-config/NodeConfigFields.vue`
  - `src/config/nodeConfigSchemas.ts`
  - `src/composables/useUpstreamNodes.ts`

## ADDED Requirements

### Requirement: OutputTypeEditor 标题控制
OutputTypeEditor 组件 SHALL 支持隐藏内部标题，由父组件控制标题显示。

#### Scenario: 隐藏内部标题
- **WHEN** 父组件设置 `showTitle` 为 `false`
- **THEN** OutputTypeEditor 不显示内部标题区域

### Requirement: ValueSourceSelector 类型过滤
ValueSourceSelector 组件 SHALL 支持通过 `allowedDataTypes` 属性过滤可选的上游节点属性类型。

#### Scenario: 过滤非字符串类型
- **WHEN** 配置 `allowedDataTypes` 为 `[DataType.STRING]`
- **THEN** 节点属性选择器只显示类型为 `string` 的属性选项

#### Scenario: 未配置类型过滤
- **WHEN** 未配置 `allowedDataTypes` 属性
- **THEN** 显示所有类型的属性选项（保持向后兼容）

### Requirement: 反序列化节点输入数据类型限制
反序列化节点的输入数据字段 SHALL 只允许引用字符串类型的上游属性。

#### Scenario: 选择输入数据来源
- **WHEN** 用户在反序列化节点配置输入数据
- **THEN** 只显示字符串类型的上游节点属性供选择
