# 修复节点显示问题 Spec

## Why
节点显示了两个名称：一个是LogicFlow默认渲染的text文本，另一个是HtmlNode卡片头部的标题。同时节点宽度可能不足以正确显示卡片内容。

## What Changes
- 在HtmlNode视图中隐藏LogicFlow默认的text渲染
- 调整节点宽度以适应卡片式设计
- 确保节点内容区域正确显示

## Impact
- Affected specs: 节点渲染系统
- Affected code: 
  - `src/nodes/base/BaseNodeView.ts` - 节点视图基类
  - `src/nodes/base/BaseNodeModel.ts` - 节点模型基类

## ADDED Requirements

### Requirement: 隐藏默认text渲染
HtmlNode应隐藏LogicFlow默认的text文本渲染，避免与卡片头部标题重复显示。

#### Scenario: 节点渲染
- **WHEN** HtmlNode渲染时
- **THEN** LogicFlow默认的text文本应被隐藏，只显示卡片头部的标题

### Requirement: 节点宽度适配
节点宽度应足够显示卡片式设计的完整内容。

#### Scenario: 节点尺寸
- **WHEN** 节点渲染时
- **THEN** 节点宽度应至少为220px，确保标题和内容完整显示

## MODIFIED Requirements
无

## REMOVED Requirements
无
