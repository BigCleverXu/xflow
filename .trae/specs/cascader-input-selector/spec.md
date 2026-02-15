# 级联选择器输入字段组件 Spec

## Why

当前节点输入字段选择器（`InputFieldSelector.vue`）使用勾选框方式进行字段选择，存在以下问题：

- 勾选交互方式与开始节点的输入变量编辑器交互风格不一致
- 多选模式在复杂场景下不够直观，用户难以快速定位所需字段
- 缺乏固定值输入能力，无法在不连接上游节点的情况下直接设置输入值
- 取消链接功能不够明显，用户需要再次点击勾选框才能取消

## What Changes

- 使用 shadcn-vue 的 Cascader 级联选择组件替换现有勾选框选择方式
- 重构输入字段选择器，支持级联下拉选择和固定值输入两种模式
- 优化取消链接功能的交互体验
- 保持与现有界面风格的一致性

## Impact

- Affected specs: 节点输入输出系统优化
- Affected code:
  - `src/components/InputFieldSelector.vue` - 输入字段选择器组件（重构）
  - `src/components/NodeConfig.vue` - 节点配置面板（适配新组件）
  - `src/types/model/node.ts` - 类型定义（可能需要扩展）

## ADDED Requirements

### Requirement: 级联选择器输入字段

系统 SHALL 使用级联选择器组件实现输入字段的选择功能。

#### Scenario: 级联选择上游节点字段

- **WHEN** 用户点击输入字段选择器时
- **THEN** 系统显示级联下拉菜单
- **AND** 第一级显示所有已连接的上游节点
- **AND** 第二级显示选中节点的输出字段（支持嵌套对象属性）

#### Scenario: 选择字段后显示

- **WHEN** 用户通过级联选择器选择某个字段
- **THEN** 系统在选择器中显示已选择的字段路径
- **AND** 格式为"节点名称.字段路径"

### Requirement: 固定值输入模式

系统 SHALL 支持用户直接输入固定值作为输入来源。

#### Scenario: 切换到固定值输入

- **WHEN** 用户选择"固定值"选项时
- **THEN** 系统显示固定值输入框
- **AND** 用户可输入任意值作为输入

#### Scenario: 固定值与级联选择切换

- **WHEN** 用户在固定值模式和级联选择模式之间切换时
- **THEN** 系统保留已输入/选择的数据
- **AND** 切换过程平滑无数据丢失

### Requirement: 取消链接功能

系统 SHALL 提供明确的取消链接功能。

#### Scenario: 取消已选择的字段链接

- **WHEN** 用户已选择某个字段后
- **THEN** 系统在选择器右侧显示清除按钮
- **AND** 点击清除按钮可取消当前选择

#### Scenario: 清空所有选择

- **WHEN** 用户点击"清空选择"按钮时
- **THEN** 系统清除所有已选择的字段映射

### Requirement: 视觉风格一致性

系统 SHALL 保持新组件与现有界面的视觉一致性。

#### Scenario: 样式匹配

- **WHEN** 级联选择器渲染时
- **THEN** 使用与现有 Select 组件一致的样式
- **AND** 使用相同的颜色方案和圆角样式
- **AND** 使用相同的字体大小和间距

#### Scenario: 类型标签显示

- **WHEN** 显示字段选项时
- **THEN** 每个选项显示对应的数据类型标签
- **AND** 类型标签使用现有的颜色编码方案

### Requirement: 响应式设计

系统 SHALL 确保组件在不同设备上正常使用。

#### Scenario: 桌面端显示

- **WHEN** 在桌面端设备上使用时
- **THEN** 级联选择器以标准尺寸显示
- **AND** 下拉菜单宽度适中

#### Scenario: 移动端适配

- **WHEN** 在移动端设备上使用时
- **THEN** 级联选择器自适应屏幕宽度
- **AND** 下拉菜单不超出屏幕边界

## MODIFIED Requirements

### Requirement: 输入字段选择器组件（重构）

系统 SHALL 重构 `InputFieldSelector.vue` 组件以使用级联选择器。

**变更内容**：

- 将勾选框选择方式替换为级联选择器
- 添加固定值输入模式支持
- 优化已选择字段的展示方式
- 保持 v-model 双向绑定兼容性

## REMOVED Requirements

### Requirement: 勾选框多选模式

**Reason**: 勾选框交互方式不够直观，与开始节点编辑器风格不一致
**Migration**: 替换为级联选择器单选模式，支持多次添加字段映射
