# 修复节点抖动问题 Spec

## Why
当节点列表为空时，在页面加载过程中，开始节点和结束节点会出现异常抖动现象。这是因为存在双重渲染问题：LogicFlow 初始化时先渲染一次默认节点，然后加载快照时又重新渲染一次，导致节点位置变化并触发 CSS 过渡动画，产生视觉抖动。

## What Changes
- 移除 `useLogicFlow.ts` 中的初始默认节点渲染，改为渲染空数据
- 在 `WorkflowEditor.vue` 中统一处理节点渲染逻辑，避免重复渲染
- 为节点添加初始渲染时的过渡禁用机制，防止首次渲染时的抖动

## Impact
- Affected code:
  - `src/composables/useLogicFlow.ts` - 修改初始化渲染逻辑
  - `src/views/WorkflowEditor.vue` - 修改快照加载逻辑
  - `src/nodes/base/BaseNodeView.ts` - 添加过渡禁用机制

## ADDED Requirements

### Requirement: 避免双重渲染
系统 SHALL 在初始化时避免对节点进行双重渲染，确保节点只被渲染一次。

#### Scenario: 初始化流程图
- **WHEN** 用户打开工作流编辑页面
- **AND** 快照数据为空
- **THEN** 系统只渲染一次默认节点（开始节点和结束节点）
- **AND** 节点位置稳定，无抖动现象

#### Scenario: 加载已有快照
- **WHEN** 用户打开工作流编辑页面
- **AND** 快照数据不为空
- **THEN** 系统只渲染一次快照中的节点
- **AND** 节点位置稳定，无抖动现象

### Requirement: 首次渲染禁用过渡动画
系统 SHALL 在节点首次渲染时禁用 CSS 过渡动画，防止位置计算过程中的抖动。

#### Scenario: 节点首次渲染
- **WHEN** 节点被首次添加到画布
- **THEN** 节点的 CSS 过渡动画被临时禁用
- **AND** 节点位置确定后恢复过渡动画
- **AND** 用户看到的是稳定显示的节点

## MODIFIED Requirements

### Requirement: LogicFlow 初始化逻辑
修改 `useLogicFlow.ts` 的初始化逻辑，不再在初始化时渲染默认节点，改为渲染空数据，等待快照加载时统一渲染。

**原有行为**：初始化时调用 `lf.render(defaultData)` 渲染默认的开始和结束节点。

**修改后行为**：初始化时调用 `lf.render({ nodes: [], edges: [] })` 渲染空数据，等待 `onLfReady` 回调后由外部控制渲染。

### Requirement: 快照加载逻辑
修改 `WorkflowEditor.vue` 的快照加载逻辑，确保节点只被渲染一次。

**原有行为**：`loadInitialSnapshot` 中判断快照是否为空，然后渲染相应数据。

**修改后行为**：保持原有逻辑，但由于初始化时不再渲染默认节点，避免了双重渲染问题。
