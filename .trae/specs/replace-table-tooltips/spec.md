# 替换表格默认 Tooltip 为 shadcn-vue Tooltip 组件 Spec

## Why
将工作流列表、执行实例列表、执行详情表格中使用的原生 HTML `:title` 属性 tooltip 替换为 shadcn-vue 的 Tooltip 组件，以保持 UI 风格一致性，提供更好的用户体验和视觉效果。

## What Changes
- **ExecutionList.vue**: 将结果摘要列的原生 `:title` tooltip 替换为 shadcn-vue Tooltip 组件
- **ExecutionDetail.vue**: 
  - 将基本信息区域结果摘要的原生 `:title` tooltip 替换为 shadcn-vue Tooltip 组件
  - 将日志表格节点ID列的原生 `:title` tooltip 替换为 shadcn-vue Tooltip 组件
- **WorkflowList.vue**: 无需修改，已使用 shadcn-vue Tooltip 组件

## Impact
- 受影响的页面: 执行实例列表页、执行详情页
- 受影响的组件: Tooltip、TooltipContent、TooltipProvider、TooltipTrigger
- 视觉风格统一: 所有 tooltip 将使用 shadcn-vue 的设计规范

## ADDED Requirements
### Requirement: ExecutionList Tooltip 替换
The system SHALL 在执行实例列表的结果摘要列使用 shadcn-vue Tooltip 组件替代原生 title 属性

#### Scenario: 结果摘要内容溢出
- **WHEN** 用户鼠标悬停在结果摘要单元格上
- **THEN** 显示 shadcn-vue 样式的 tooltip 展示完整内容

### Requirement: ExecutionDetail Tooltip 替换
The system SHALL 在执行详情页的基本信息区域结果摘要和日志表格节点ID列使用 shadcn-vue Tooltip 组件替代原生 title 属性

#### Scenario: 结果摘要内容溢出
- **WHEN** 用户鼠标悬停在基本信息区域的结果摘要上
- **THEN** 显示 shadcn-vue 样式的 tooltip 展示完整内容

#### Scenario: 节点ID内容溢出
- **WHEN** 用户鼠标悬停在日志表格的节点ID单元格上
- **THEN** 显示 shadcn-vue 样式的 tooltip 展示完整节点ID

## MODIFIED Requirements
无

## REMOVED Requirements
无
