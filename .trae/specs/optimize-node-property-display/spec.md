# 节点属性显示优化规格说明

## Why
当前所有节点的属性文本字体过小（9-12px），导致用户难以清晰阅读节点内容。同时HTTP请求节点的URL显示存在问题：URL超过30字符会被截断显示省略号，且变量引用格式不友好，影响用户对完整URL的查看和理解。

## What Changes
- 调整所有节点属性文本的字体大小，提升可读性
- HTTP请求节点URL显示优化：
  - 完整显示URL，不使用省略号截断
  - URL过长时支持自动换行
  - 变量引用格式从`{{nodeId.property}}`转换为`节点中文名称.属性名`格式显示

## Impact
- Affected specs: 节点属性显示
- Affected code:
  - `src/nodes/output/views.ts` - HttpRequestNodeView类
  - `src/nodes/logic/views.ts` - ConditionLogicNodeView、SwitchLogicNodeView、DelayLogicNodeView类

## ADDED Requirements
### Requirement: 节点属性字体大小优化
系统应提供清晰的节点属性文本显示，确保所有属性文本字体大小不小于12px。

#### Scenario: 节点属性字体显示
- **WHEN** 用户查看流程编辑器中的任意节点
- **THEN** 节点内所有属性文本（方法标签、URL、条件规则、延迟时间等）的字体大小应不小于12px

### Requirement: HTTP请求节点URL完整显示
系统应完整显示HTTP请求节点的URL，不使用省略号截断，支持自动换行。

#### Scenario: URL完整显示
- **WHEN** 用户配置HTTP请求节点并输入较长URL
- **THEN** URL应完整显示，不使用省略号；当URL超出显示区域宽度时应自动换行

### Requirement: URL变量引用格式优化
系统应将URL中的变量引用`{{nodeId.property}}`转换为可读格式`节点中文名称.属性名`显示。

#### Scenario: 变量引用显示
- **WHEN** HTTP请求节点的URL包含对其他节点属性的引用
- **THEN** 引用部分应显示为"节点中文名称.属性名"格式，而非原始的`{{nodeId.property}}`格式

## MODIFIED Requirements
### Requirement: 条件节点属性显示
原有：字体大小10px，存在溢出截断
修改后：字体大小不小于12px，支持完整显示

### Requirement: 分支节点属性显示
原有：字体大小10px，存在溢出截断
修改后：字体大小不小于12px，支持完整显示

### Requirement: 延迟节点属性显示
原有：延迟时间字体大小12px
修改后：保持12px或更大，确保一致性和可读性
