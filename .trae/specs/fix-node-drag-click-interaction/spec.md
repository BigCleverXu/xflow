# 节点拖拽与点击交互修复 Spec

## Why
当前节点交互存在逻辑错误：用户拖拽节点时会错误地触发配置弹窗显示。这是因为 LogicFlow 在拖拽开始时也会触发 `node:click` 事件，导致 `selectedNode` 被设置，从而显示配置弹窗。实际需求是仅在单独点击节点时才显示配置弹窗，拖拽操作不应触发弹窗。

## What Changes
- 在 `useLogicFlow.ts` 中添加拖拽状态追踪机制
- 修改 `node:click` 事件处理逻辑，区分点击和拖拽操作
- 确保拖拽操作不会设置 `selectedNode`，从而避免显示配置弹窗

## Impact
- Affected specs: 节点交互行为
- Affected code: `src/composables/useLogicFlow.ts`

## ADDED Requirements

### Requirement: 拖拽与点击交互分离
系统 SHALL 正确区分节点的拖拽操作和点击操作，确保拖拽操作不会触发配置弹窗。

#### Scenario: 点击节点显示配置弹窗
- **WHEN** 用户单击节点（无拖拽移动）
- **THEN** 系统应选中该节点并显示配置弹窗

#### Scenario: 拖拽节点不显示配置弹窗
- **WHEN** 用户拖拽节点并移动位置
- **THEN** 系统不应选中该节点，不应显示配置弹窗

#### Scenario: 拖拽后释放节点
- **WHEN** 用户完成节点拖拽并释放
- **THEN** 系统应更新节点位置，不显示配置弹窗

## MODIFIED Requirements

### Requirement: 节点点击事件处理
原有的 `node:click` 事件处理需要增加拖拽状态检测，只有在非拖拽状态下才选中节点。

## REMOVED Requirements
无
