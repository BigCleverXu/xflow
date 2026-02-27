# 统一节点属性选择框交互规范

## Why
当前项目中存在多种节点属性选择框的实现方式，导致交互体验不一致。HTTP请求节点使用了图标切换模式，而其他节点使用下拉选择或Popover模式。需要统一所有节点的属性选择框交互，提升用户体验的一致性和可维护性。

## What Changes
- 创建可复用的通用组件 `ValueSourceSelector.vue`，封装图标切换交互逻辑
- 统一所有节点属性选择框使用相同的交互模式：点击图标切换固定值与节点属性
- 重构现有组件以使用新的通用组件
- 保持所有原有业务规则、数据处理逻辑及功能表现不变

## Impact
- **Affected specs**: 节点配置系统、输入变量系统、条件规则系统
- **Affected code**: 
  - `BodyParamsEditor.vue` - HTTP请求体参数编辑器
  - `HeadersEditor.vue` - HTTP请求头编辑器
  - `InputNodeVariableItem.vue` - 输入变量项组件
  - `ConditionRuleEditor.vue` - 条件规则编辑器
  - `SwitchRuleEditor.vue` - 开关规则编辑器

## ADDED Requirements

### Requirement: 通用值来源选择器组件
系统应提供可复用的 `ValueSourceSelector` 组件，支持通过图标切换固定值与节点属性两种输入模式。

#### Scenario: 切换到固定值模式
- **WHEN** 用户点击切换按钮且当前为节点属性模式
- **THEN** 组件切换为固定值模式，显示输入框，图标变为Edit图标，背景变为蓝色

#### Scenario: 切换到节点属性模式
- **WHEN** 用户点击切换按钮且当前为固定值模式
- **THEN** 组件切换为节点属性模式，显示节点属性选择器，图标变为Link图标，背景变为透明

#### Scenario: 选择节点属性
- **WHEN** 用户在节点属性模式下点击选择器
- **THEN** 显示上游节点属性列表，支持多级导航选择

#### Scenario: 清空选择
- **WHEN** 用户点击清空按钮
- **THEN** 清空当前选择的值来源，重置为初始状态

### Requirement: 组件API设计
通用组件应提供清晰的Props和Events接口。

#### Scenario: Props定义
- **GIVEN** 组件需要接收配置
- **WHEN** 使用组件时
- **THEN** 支持以下Props：
  - `modelValue`: 当前值对象（包含valueType, sourceNodeId, sourceFieldPath, fixedValue）
  - `lf`: LogicFlow实例
  - `nodeId`: 当前节点ID
  - `placeholder`: 占位文本
  - `disabled`: 禁用状态

#### Scenario: Events定义
- **GIVEN** 组件需要通知父组件状态变化
- **WHEN** 值发生变化时
- **THEN** 触发 `update:modelValue` 事件，传递完整的值对象

### Requirement: 统一交互样式
所有使用值来源选择的地方应保持一致的视觉样式。

#### Scenario: 固定值模式样式
- **WHEN** 组件处于固定值模式
- **THEN** 切换按钮显示蓝色背景（bg-blue-50）、蓝色边框（border-blue-300）、蓝色文字（text-blue-600）、Edit图标

#### Scenario: 节点属性模式样式
- **WHEN** 组件处于节点属性模式
- **THEN** 切换按钮显示透明背景、默认边框（border-input）、灰色文字（text-muted-foreground）、Link图标

#### Scenario: 已选择值样式
- **WHEN** 已选择节点属性或输入固定值
- **THEN** 选择器显示蓝色边框（border-blue-300）、浅蓝背景（bg-blue-50/50）、蓝色文字（text-blue-700）

### Requirement: 数据类型支持
组件应支持显示数据类型标签。

#### Scenario: 显示数据类型
- **WHEN** 节点属性具有数据类型信息
- **THEN** 在选项列表中显示对应的数据类型标签（如string、number、boolean等）

#### Scenario: 数据类型颜色编码
- **WHEN** 显示数据类型标签
- **THEN** 不同数据类型使用不同的颜色：
  - string: 绿色（bg-green-100 text-green-700）
  - number: 蓝色（bg-blue-100 text-blue-700）
  - boolean: 紫色（bg-purple-100 text-purple-700）
  - object: 橙色（bg-orange-100 text-orange-700）
  - array: 黄色（bg-yellow-100 text-yellow-700）

## MODIFIED Requirements

### Requirement: BodyParamsEditor组件重构
将现有的值来源选择逻辑替换为通用组件。

#### Scenario: 使用ValueSourceSelector
- **WHEN** 重构BodyParamsEditor
- **THEN** 将第286-344行的自定义选择器替换为ValueSourceSelector组件
- **AND** 保持原有的验证逻辑和数据处理不变

### Requirement: HeadersEditor组件重构
将现有的值来源选择逻辑替换为通用组件。

#### Scenario: 使用ValueSourceSelector
- **WHEN** 重构HeadersEditor
- **THEN** 将第422-480行的自定义选择器替换为ValueSourceSelector组件
- **AND** 保持预设请求头的特殊逻辑不变

### Requirement: InputNodeVariableItem组件重构
将现有的Popover选择器替换为图标切换模式。

#### Scenario: 添加切换按钮
- **WHEN** 重构InputNodeVariableItem
- **THEN** 在值来源选择器前添加图标切换按钮
- **AND** 移除Popover中的"固定值"选项
- **AND** 改为通过切换按钮进入固定值输入模式

### Requirement: ConditionRuleEditor组件重构
将目标值选择器的Select替换为图标切换模式。

#### Scenario: 替换目标类型选择
- **WHEN** 重构ConditionRuleEditor
- **THEN** 移除targetType的Select下拉框
- **AND** 使用ValueSourceSelector组件替代
- **AND** 保持条件规则的数据结构不变

## REMOVED Requirements

### Requirement: 移除不一致的交互模式
**Reason**: 统一交互体验，提升可维护性
**Migration**: 所有使用旧交互模式的组件将迁移到新的ValueSourceSelector组件
