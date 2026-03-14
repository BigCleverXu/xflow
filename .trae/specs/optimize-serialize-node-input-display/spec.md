# 优化序列化节点输入属性显示

## Why
当前序列化节点在显示输入属性时，只显示字段路径（如 `节点属性: a`），用户无法直观知道数据来自哪个节点。应该显示节点名称和字段路径的组合（如 `开始节点.a`），提升用户体验。

## What Changes
- 修改序列化节点视图，将输入属性显示从 `节点属性: a` 改为 `节点名称.a` 格式
- 参考HTTP请求节点的 `parseUrlVariables` 方法实现节点名称解析

## Impact
- Affected specs: 序列化节点视图
- Affected code: `src/nodes/serialize/views.ts`

## ADDED Requirements

### Requirement: 输入属性显示优化
系统应在序列化节点视图中显示完整的输入来源信息。

#### Scenario: 显示节点属性来源
- **WHEN** 用户配置序列化节点从上游节点获取数据
- **THEN** 节点视图显示格式为 `节点名称.字段路径`
- **AND** 节点名称从 graphModel 中动态获取
- **AND** 如果节点不存在则显示节点ID

#### Scenario: 显示固定值输入
- **WHEN** 用户配置序列化节点使用固定值
- **THEN** 节点视图显示格式为 `固定值: xxx`
- **AND** 保持原有显示逻辑不变

#### Scenario: 未配置输入
- **WHEN** 用户未配置输入数据
- **THEN** 显示提示文本 `点击配置输入数据`

## MODIFIED Requirements
无

## REMOVED Requirements
无
