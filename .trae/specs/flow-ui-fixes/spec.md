# 前端显示问题修复 - 产品需求文档

## Overview
- **Summary**: 修复前端工作流编辑器中的节点显示问题，包括节点抖动和节点底部被部分遮盖的问题，确保节点显示稳定且完整。
- **Purpose**: 提升用户体验，确保工作流编辑器在运行连接线动画或渲染时能够稳定显示节点，避免视觉干扰。
- **Target Users**: 使用工作流编辑器的开发人员和业务用户。

## Goals
- 解决节点抖动问题，确保节点在渲染和动画过程中保持稳定
- 修复节点底部被部分遮盖的问题，确保节点完整显示
- 优化节点渲染性能，减少动画对节点显示的影响

## Non-Goals (Out of Scope)
- 不修改节点的基本功能和交互逻辑
- 不改变节点的外观样式和设计
- 不优化其他非显示相关的性能问题

## Background & Context
- 当前工作流编辑器使用 LogicFlow 作为核心图形库
- 节点渲染使用自定义的 BaseNodeView 实现
- 连接线动画通过 useFlowAnimation 组合式函数管理
- 节点高度通过 ResizeObserver 动态调整

## Functional Requirements
- **FR-1**: 节点在渲染和动画过程中保持稳定，无抖动现象
- **FR-2**: 节点完整显示，底部不被遮盖
- **FR-3**: 连接线动画不影响节点的显示稳定性

## Non-Functional Requirements
- **NFR-1**: 修复后节点渲染性能不劣于当前水平
- **NFR-2**: 修复方案兼容现有代码结构和 LogicFlow 库
- **NFR-3**: 修复后用户体验明显改善，视觉效果更加稳定

## Constraints
- **Technical**: 基于现有的 LogicFlow 库和 Vue 3 框架
- **Dependencies**: 依赖 LogicFlow 核心库和 @logicflow/extension 扩展

## Assumptions
- 节点抖动问题主要由 ResizeObserver 触发的频繁高度更新导致
- 节点底部被遮盖问题可能与节点定位或 z-index 有关
- 连接线动画可能影响节点的渲染性能和稳定性

## Acceptance Criteria

### AC-1: 节点稳定显示
- **Given**: 用户在工作流编辑器中查看或编辑流程
- **When**: 连接线动画运行或节点重新渲染时
- **Then**: 节点保持稳定，无抖动现象
- **Verification**: `human-judgment`
- **Notes**: 可通过肉眼观察节点是否有明显的位置或大小变化

### AC-2: 节点完整显示
- **Given**: 用户在工作流编辑器中查看节点
- **When**: 节点内容较多或连接线动画运行时
- **Then**: 节点底部完整显示，不被其他元素遮盖
- **Verification**: `human-judgment`
- **Notes**: 可通过查看节点底部内容是否完整显示来验证

### AC-3: 动画流畅性
- **Given**: 用户在工作流编辑器中运行流程
- **When**: 连接线动画运行时
- **Then**: 动画流畅，不影响节点的显示稳定性
- **Verification**: `human-judgment`
- **Notes**: 可通过观察动画是否流畅以及节点是否稳定来验证

## Open Questions
- [ ] 节点抖动是否与 LogicFlow 的渲染机制有关？
- [ ] 节点底部被遮盖是否与节点的 z-index 设置有关？
- [ ] 连接线动画是否会触发不必要的节点重渲染？