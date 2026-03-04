# 页面布局调整 - 节点库迁移至顶部工具栏 Spec

## Why

当前节点库位于左侧边栏，占用固定的侧边空间，限制了画布的可用宽度。将节点库迁移至顶部工具栏区域可以最大化画布空间利用，同时保持节点库功能的完整性和可访问性。这种布局更符合现代流程编辑器的设计趋势，提升用户的工作效率和视觉体验。

## What Changes

- 将 FlowNodeLibrary 组件从左侧边栏位置迁移至顶部工具栏区域
- 调整 FlowNodeLibrary 组件的布局方向从垂直列表改为水平展开的折叠面板
- 修改 FlowEditor.vue 的布局结构，移除侧边栏布局
- 调整 FlowToolbar.vue 以集成节点库功能
- 优化节点库在顶部工具栏中的交互方式（下拉/展开面板）
- 确保节点拖拽功能在新位置正常工作
- 添加响应式设计支持，在小屏幕上提供合适的展示方式

## Impact

- Affected specs: 无直接影响
- Affected code:
  - `src/components/FlowEditor.vue` - 移除侧边栏布局
  - `src/components/FlowToolbar.vue` - 集成节点库功能
  - `src/components/FlowNodeLibrary.vue` - 调整布局样式适应顶部展示
  - 可能需要新增 `src/components/FlowNodeLibraryPanel.vue` - 顶部下拉面板组件

## ADDED Requirements

### Requirement: 顶部工具栏节点库

系统 SHALL 在顶部工具栏区域提供节点库访问入口。

#### Scenario: 节点库入口展示

- **WHEN** 用户查看顶部工具栏
- **THEN** 节点库入口 SHALL 以按钮或标签形式展示
- **AND** 点击入口 SHALL 展开节点库面板
- **AND** 面板 SHALL 包含所有节点分类和节点列表

#### Scenario: 节点库面板交互

- **WHEN** 用户展开节点库面板
- **THEN** 面板 SHALL 以下拉面板或弹出面板形式展示
- **AND** 用户 SHALL 能够搜索节点
- **AND** 用户 SHALL 能够拖拽节点到画布
- **AND** 点击面板外部 SHALL 关闭面板

### Requirement: 响应式布局

系统 SHALL 支持不同屏幕尺寸下的节点库展示。

#### Scenario: 大屏幕展示

- **WHEN** 屏幕宽度 >= 1280px
- **THEN** 节点库面板 SHALL 展示完整的节点分类和描述

#### Scenario: 中等屏幕展示

- **WHEN** 屏幕宽度在 768px 到 1280px 之间
- **THEN** 节点库面板 SHALL 保持完整功能
- **AND** 可适当调整面板宽度和节点项布局

#### Scenario: 小屏幕展示

- **WHEN** 屏幕宽度 < 768px
- **THEN** 节点库面板 SHALL 以紧凑模式展示
- **AND** 节点项 SHALL 以图标为主展示

### Requirement: 节点拖拽功能保持

系统 SHALL 确保节点拖拽功能在新位置正常工作。

#### Scenario: 节点拖拽到画布

- **WHEN** 用户从顶部节点库拖拽节点
- **THEN** 节点 SHALL 能够正确拖拽到画布任意位置
- **AND** 拖拽过程中节点库面板 SHALL 保持打开状态
- **AND** 节点放置后 SHALL 正确创建在画布上

## MODIFIED Requirements

### Requirement: FlowEditor 布局结构

FlowEditor 组件的布局结构 SHALL 移除左侧边栏。

- 移除 `<div class="flex flex-1 overflow-hidden">` 中的 FlowNodeLibrary 侧边栏
- 画布区域 SHALL 占满整个宽度
- 节点库功能 SHALL 通过 FlowToolbar 访问

### Requirement: FlowToolbar 组件扩展

FlowToolbar 组件 SHALL 集成节点库入口。

- 添加节点库按钮/入口
- 集成节点库面板组件
- 处理节点库面板的展开/收起状态

## REMOVED Requirements

### Requirement: 左侧边栏节点库

FlowNodeLibrary 作为左侧固定边栏的展示方式 SHALL 被移除。

**Reason**: 节点库迁移至顶部工具栏，不再需要左侧边栏布局。

**Migration**: 节点库功能通过顶部工具栏的下拉面板提供。
