# 修复版本切换时节点渲染样式问题 Spec

## Why

当前在进行版本切换操作时,节点在渲染过程中会出现向下位移现象,导致部分节点内容被遮挡。这是由于节点高度动态计算和渲染时序问题引起的布局偏移,影响用户体验。

## What Changes

- 修复节点在版本切换时的初始渲染高度问题
- 优化节点高度动态计算的时序逻辑
- 确保节点在渲染前具有正确的初始高度
- 改进 ResizeObserver 的触发时机

## Impact

- Affected specs: 节点渲染系统
- Affected code:
  - `src/nodes/base/BaseNodeView.ts` - 节点视图渲染逻辑
  - `src/nodes/base/BaseHtmlNodeModel.ts` - 节点模型高度管理
  - `src/views/WorkflowEditor.vue` - 版本切换逻辑

## ADDED Requirements

### Requirement: 节点渲染高度稳定性

系统 SHALL 在版本切换时确保节点位置保持稳定,所有节点内容完整可见,无任何遮挡情况发生。

#### Scenario: 版本切换时节点渲染

- **WHEN** 用户切换工作流版本
- **THEN** 节点应立即以正确的高度渲染,不出现向下位移
- **AND** 所有节点内容应完整可见
- **AND** 节点位置应与保存时一致

#### Scenario: 节点首次渲染

- **WHEN** 节点首次被渲染到画布上
- **THEN** 节点应使用默认高度或保存的高度
- **AND** 不应触发不必要的高度重新计算
- **AND** 节点不应出现视觉跳动

### Requirement: 节点高度计算优化

系统 SHALL 优化节点高度的动态计算逻辑,避免在渲染过程中触发多次布局重计算。

#### Scenario: ResizeObserver 触发优化

- **WHEN** 节点内容发生变化需要调整高度
- **THEN** ResizeObserver 应在合适的时机触发
- **AND** 高度计算应考虑节点的初始渲染状态
- **AND** 避免在首次渲染时触发不必要的高度更新

## MODIFIED Requirements

### Requirement: 节点初始化流程

节点初始化时 SHALL 正确设置初始高度,避免后续动态调整导致的布局偏移。

**修改点:**

- 在 `initNodeData` 中保存并恢复节点高度
- 在 `setAttributes` 中使用保存的高度或默认高度
- 在首次渲染时跳过过渡动画

## REMOVED Requirements

无移除的需求。
