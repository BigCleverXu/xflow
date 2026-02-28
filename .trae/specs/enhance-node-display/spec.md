# 节点显示信息优化 Spec

## Why
当前节点在画布上显示的信息不够完整，开始节点缺少变量类型显示，结束节点显示的是输出格式而非输出变量，HTTP请求节点需要显示解析后的请求地址以便用户直观了解URL配置。

## What Changes
- 开始节点：在显示输入变量时，同时显示变量对应的属性类型
- 结束节点：移除输出格式显示，改为显示输出变量及其类型
- HTTP请求节点：显示解析后的请求地址（将变量引用转换为可读格式）

## Impact
- Affected specs: 节点视图显示
- Affected code: 
  - `src/nodes/base/BaseNodeViews.ts` (StartNodeView, EndNodeView)
  - `src/nodes/output/views.ts` (HttpRequestNodeView)

## ADDED Requirements

### Requirement: 开始节点显示变量类型
系统应在开始节点的内容区域显示每个输入变量的名称和类型。

#### Scenario: 显示输入变量及类型
- **WHEN** 用户配置了开始节点的输入变量
- **THEN** 节点内容区域应显示变量名称和类型标签（如 `变量名 [string]`）

### Requirement: 结束节点显示输出变量
系统应在结束节点的内容区域显示配置的输出变量及其类型，而非输出格式。

#### Scenario: 显示输出变量及类型
- **WHEN** 用户配置了结束节点的输出变量
- **THEN** 节点内容区域应显示输出变量名称和类型标签

#### Scenario: 无输出变量时显示提示
- **WHEN** 用户未配置输出变量
- **THEN** 节点内容区域应显示"点击配置输出变量"提示

### Requirement: HTTP请求节点显示解析后的URL
系统应在HTTP请求节点显示解析后的请求地址，将变量引用转换为可读格式。

#### Scenario: 显示包含变量引用的URL
- **WHEN** URL中包含变量引用（如 `{{nodeId.propertyPath}}`）
- **THEN** 节点应显示解析后的格式，如 `https://api.example.com/{节点名.属性}`

#### Scenario: 显示纯文本URL
- **WHEN** URL为纯文本（无变量引用）
- **THEN** 节点应直接显示URL（截断处理）

## MODIFIED Requirements
无

## REMOVED Requirements
无
