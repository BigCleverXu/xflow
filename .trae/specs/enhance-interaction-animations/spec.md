# 动画效果增强 Spec

## Why
当前应用中两个关键交互的动画效果显得生硬、缺乏流畅性：
1. 节点右上角菜单点击展开动画过于简单，只有基础的淡入效果，且退出时直接隐藏无过渡
2. 右键删除连接线的动画仅改变颜色，缺乏视觉反馈的层次感和流畅性

这些生硬的动画影响了用户体验，需要增强为更灵动、流畅、专业的视觉效果。

## What Changes
- 为节点下拉菜单添加完整的进入/退出动画系统
- 增强连接线删除的视觉反馈动画
- 添加缺失的 CSS keyframe 动画定义
- 优化动画时长和缓动函数

## Impact
- Affected specs: UI 交互体验
- Affected code:
  - `src/nodes/base/BaseNodeView.ts` - 菜单动画逻辑
  - `src/composables/useLogicFlow.ts` - 连接线删除动画
  - `src/components/EdgeContextMenu.vue` - 右键菜单动画
  - `src/styles/main.css` - CSS 动画定义
  - `src/config/ui.ts` - 动画配置常量

## ADDED Requirements

### Requirement: 节点菜单动画增强
系统应为节点右上角下拉菜单提供流畅的进入和退出动画效果。

#### Scenario: 菜单展开动画
- **WHEN** 用户点击节点右上角的菜单图标
- **THEN** 菜单应以缩放+淡入的组合动画平滑出现
- **AND** 动画应从菜单图标位置开始，向右下方展开
- **AND** 动画时长应为 200ms，使用 cubic-bezier(0.16, 1, 0.3, 1) 缓动函数
- **AND** 菜单项应依次延迟出现（stagger 效果）

#### Scenario: 菜单关闭动画
- **WHEN** 用户点击菜单外部区域或选择菜单项
- **THEN** 菜单应以缩放+淡出的组合动画平滑消失
- **AND** 动画时长应为 150ms，使用 ease-in 缓动函数
- **AND** 动画完成后菜单元素应被移除

### Requirement: 连接线删除动画增强
系统应为连接线删除操作提供丰富的视觉反馈动画。

#### Scenario: 删除前视觉反馈
- **WHEN** 用户点击右键菜单的删除选项
- **THEN** 连接线应先闪烁红色警示效果
- **AND** 连接线应以波浪式动画逐渐消失
- **AND** 动画应包含颜色渐变、虚线化、透明度降低的组合效果
- **AND** 总动画时长应为 400ms

#### Scenario: 右键菜单动画
- **WHEN** 用户右键点击连接线
- **THEN** 右键菜单应以弹性缩放动画出现
- **AND** 菜单应有轻微的阴影扩散效果
- **WHEN** 菜单关闭时
- **THEN** 应有平滑的缩小淡出动画

### Requirement: CSS 动画基础设施
系统应提供完整的 CSS keyframe 动画定义。

#### Scenario: 动画 Keyframe 定义
- **WHEN** 代码引用动画名称时
- **THEN** 应在 CSS 中存在对应的 @keyframes 定义
- **AND** 应包含以下动画：
  - `fadeIn` - 淡入动画
  - `fadeOut` - 淡出动画
  - `scaleIn` - 缩放进入动画
  - `scaleOut` - 缩放退出动画
  - `menuSlideIn` - 菜单滑入动画
  - `edgeDeleteFlash` - 连接线删除闪烁
  - `edgeDissolve` - 连接线溶解动画

### Requirement: 动画配置管理
系统应提供统一的动画配置常量。

#### Scenario: 动画配置访问
- **WHEN** 代码需要使用动画参数时
- **THEN** 应从 `src/config/ui.ts` 的 ANIMATION 常量获取
- **AND** 配置应包含：
  - `MENU_ENTER_DURATION` - 菜单进入时长
  - `MENU_EXIT_DURATION` - 菜单退出时长
  - `MENU_EASING_ENTER` - 菜单进入缓动函数
  - `MENU_EASING_EXIT` - 菜单退出缓动函数
  - `EDGE_DELETE_DURATION` - 连接线删除动画时长
  - `STAGGER_DELAY` - 菜单项延迟间隔
