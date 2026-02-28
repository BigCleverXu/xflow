# 底部状态栏组件化封装 Spec

## Why
当前 FlowEditor.vue 中的底部状态栏（行173-190）与主要组件混在一起，违反了单一职责原则，降低了代码的可维护性和可复用性。通过组件化封装，可以将状态栏的显示逻辑、样式和交互独立出来，便于后续维护和扩展。

## What Changes
- 创建新的 `FlowStatusBar.vue` 组件
- 将底部状态栏的 HTML 结构、样式和逻辑从 FlowEditor.vue 中抽离
- 定义清晰的 Props 接口，支持状态文本、节点数量、连线数量、提示信息等参数
- 定义事件回调机制，支持自定义交互
- 在 FlowEditor.vue 中引入并使用新组件

## Impact
- 受影响的规范：无
- 受影响的代码：
  - 新增：`src/components/FlowStatusBar.vue`
  - 修改：`src/components/FlowEditor.vue`

## ADDED Requirements
### Requirement: FlowStatusBar 组件
系统 SHALL 提供一个可复用的底部状态栏组件 FlowStatusBar

#### Scenario: 基础显示
- **WHEN** 父组件传入 statusText、nodeCount、edgeCount、hintText 参数
- **THEN** 组件正确显示状态文本、节点数量、连线数量和提示信息

#### Scenario: 自定义提示信息
- **WHEN** 父组件不传入 hintText 参数
- **THEN** 显示默认提示"拖拽节点到画布，点击节点连接点创建连线"

#### Scenario: 空状态显示
- **WHEN** 传入空字符串或0值时
- **THEN** 组件正确显示空状态（0仍然显示为0）

## MODIFIED Requirements
### Requirement: FlowEditor 组件
[Complete modified requirement]
FlowEditor SHALL 使用 FlowStatusBar 组件替代原有的内联底部状态栏

## REMOVED Requirements
### Requirement: FlowEditor 内联状态栏
**Reason**: 代码重构，移至独立组件
**Migration**: 使用 FlowStatusBar 组件替代
