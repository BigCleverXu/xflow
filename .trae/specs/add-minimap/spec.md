# 小地图 MiniMap 功能规格

## Why
根据 LogicFlow 官方文档，需要为流程编辑器添加小地图(MiniMap)功能，以便用户能够快速查看整个流程的全貌并导航到特定区域。

## What Changes
- 在 FlowEditor.vue 中导入 MiniMap 组件
- 在 LogicFlow 实例初始化后启用 MiniMap 插件
- 在 lf.render() 后调用 show() 方法显示小地图
- 添加控制小地图显示/隐藏的按钮到工具栏

## Impact
- Affected specs: FlowEditor 流程编辑器组件
- Affected files: src/components/FlowEditor.vue, src/components/FlowToolbar.vue

## ADDED Requirements
### Requirement: 小地图功能
系统 SHALL 提供小地图功能，允许用户快速查看和导航流程全图。

#### Scenario: 显示小地图
- **WHEN** 页面加载完成且 LogicFlow 初始化成功后
- **THEN** 小地图自动显示在画布右下角

#### Scenario: 隐藏小地图
- **WHEN** 用户点击工具栏中的小地图切换按钮
- **THEN** 小地图隐藏，再次点击可重新显示
