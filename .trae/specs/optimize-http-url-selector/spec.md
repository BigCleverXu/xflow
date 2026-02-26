# HTTP请求节点URL字段属性选择优化 Spec

## Why
当前HTTP请求节点的URL配置仅为普通文本输入框，用户无法直接选择上游已链接节点的属性作为URL的一部分。这导致用户需要手动复制粘贴变量引用，操作繁琐且容易出错。需要优化URL字段配置，允许用户通过可视化选择器选择上游节点属性，提升配置效率和准确性。

## What Changes
- 为HTTP请求节点的URL字段添加节点属性选择功能
- 创建URL字段选择器组件，支持选择上游节点的属性
- 选择完成后显示被选中节点的中文名称及属性信息
- 对被选中的节点和属性采用高亮样式显示
- 隐藏节点ID，仅展示用户友好的节点名称
- 保持现有节点配置系统的兼容性

## Impact
- Affected specs: HTTP请求节点配置、节点属性选择器
- Affected code:
  - `src/config/nodeConfigSchemas.ts` - 可能需要扩展配置字段类型
  - `src/components/NodeConfig.vue` - HTTP请求节点URL字段的渲染逻辑
  - 新增组件: `src/components/UrlFieldSelector.vue` - URL字段选择器组件
  - `src/composables/useUpstreamNodes.ts` - 上游节点属性获取逻辑（已存在，可复用）

## ADDED Requirements

### Requirement: URL字段属性选择功能
HTTP请求节点的URL字段必须支持选择上游已链接节点的属性。

#### Scenario: 打开URL字段选择器
- **WHEN** 用户点击URL字段的属性选择按钮
- **THEN** 显示上游节点属性选择器，列出所有已链接的上游节点及其属性

#### Scenario: 选择节点属性
- **WHEN** 用户从选择器中选择某个上游节点的属性
- **THEN** URL字段中插入该属性的引用表达式

#### Scenario: 无上游节点时
- **WHEN** 当前节点没有上游链接节点
- **THEN** 选择器显示空状态提示，引导用户先建立节点连接

### Requirement: 节点名称友好显示
选择器中必须显示节点的中文名称，而非节点ID。

#### Scenario: 显示节点名称
- **WHEN** 选择器展示上游节点列表
- **THEN** 每个节点显示其在画布上配置的中文名称（text属性值）

#### Scenario: 节点名称缺失时
- **WHEN** 节点没有配置名称
- **THEN** 显示节点类型作为备用名称

### Requirement: 属性信息展示
选择器中必须清晰展示节点的属性信息。

#### Scenario: 展示节点属性
- **WHEN** 用户展开某个上游节点
- **THEN** 显示该节点的所有输出属性及其数据类型

#### Scenario: HTTP请求节点属性
- **WHEN** 上游节点为HTTP请求节点
- **THEN** 显示其固定输出属性：data、headers、status及其类型

#### Scenario: 开始节点属性
- **WHEN** 上游节点为开始节点
- **THEN** 显示其配置的输入变量作为输出属性

### Requirement: 高亮样式显示
被选中的节点和属性必须采用高亮样式显示。

#### Scenario: 已选择属性高亮
- **WHEN** URL字段中已包含对某节点属性的引用
- **THEN** 该引用以高亮样式（如标签形式）显示，带有节点名称和属性名

#### Scenario: 高亮样式规格
- **WHEN** 显示已选择的属性引用
- **THEN** 使用蓝色背景、圆角标签样式，包含节点图标、节点名称和属性名称

### Requirement: 即时反馈交互
选择操作必须具有即时反馈。

#### Scenario: 选择属性即时反馈
- **WHEN** 用户点击选择某个属性
- **THEN** 立即在URL字段中插入引用，并关闭选择器

#### Scenario: 删除引用即时反馈
- **WHEN** 用户删除某个已选择的属性引用
- **THEN** 立即从URL字段中移除该引用

### Requirement: 系统兼容性
新功能必须与现有节点配置系统兼容。

#### Scenario: 保留手动输入能力
- **WHEN** 用户不使用属性选择器
- **THEN** 仍可手动在URL字段中输入任意文本

#### Scenario: 混合输入支持
- **WHEN** URL字段同时包含手动输入文本和属性引用
- **THEN** 两者可以共存，属性引用以特殊格式标记

#### Scenario: 保存配置兼容
- **WHEN** 保存节点配置
- **THEN** URL字段中的属性引用被正确保存和恢复

## MODIFIED Requirements

### Requirement: HTTP请求节点配置Schema扩展
扩展URL字段配置，支持属性选择器类型。

**原实现：**
```typescript
// src/config/nodeConfigSchemas.ts
'http-request': [
  { key: 'method', label: '请求方法', type: 'select', options: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'], required: false },
  { key: 'url', label: 'URL', type: 'text', required: false },
  { key: 'body', label: '请求体', type: 'textarea', required: false },
  { key: 'timeout', label: '超时(ms)', type: 'number', required: false }
]
```

**新实现：**
```typescript
// src/config/nodeConfigSchemas.ts
'http-request': [
  { key: 'method', label: '请求方法', type: 'select', options: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'], required: false },
  { key: 'url', label: 'URL', type: 'url-with-selector', required: false },
  { key: 'body', label: '请求体', type: 'textarea', required: false },
  { key: 'timeout', label: '超时(ms)', type: 'number', required: false }
]
```

### Requirement: NodeConfig组件URL字段渲染
修改NodeConfig组件，为URL字段提供特殊渲染。

**原实现：**
URL字段作为普通文本输入框渲染。

**新实现：**
URL字段使用UrlFieldSelector组件渲染，支持属性选择和手动输入。

## REMOVED Requirements

无移除的需求。此优化为增量功能，不影响现有功能。
