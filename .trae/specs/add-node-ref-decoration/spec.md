# JSON编辑器上游节点引用文本装饰功能 Spec

## Why
当前编辑器显示上游节点引用时使用英文节点ID（如`start-node.a`），不直观，用户需要对照流程图才能理解引用的是哪个节点。通过Monaco的Decorations文本装饰器功能，可以将节点ID实时替换显示为对应的中文名称（如`开始节点.a`），提升编辑体验和可读性。

## What Changes
- 在`JsonEditorWithRef.vue`组件中集成Monaco Decoration API
- 建立节点ID到中文名称的映射关系
- 实现实时文本装饰器，在编辑器中用中文名称替换显示英文节点ID
- 装饰器随内容变化实时更新
- 确保装饰功能不影响原始数据和复制操作

## Impact
- Affected specs: json-editor-with-upstream-ref
- Affected code:
  - 修改: `src/components/ui/monaco-editor/JsonEditorWithRef.vue`
  - 新增: `src/components/ui/monaco-editor/nodeRefDecoration.ts` (装饰器工具函数)

## ADDED Requirements

### Requirement: 上游节点引用装饰器
系统应通过Monaco Decoration API实现上游节点引用的中文显示装饰。

#### Scenario: 节点ID到中文名称映射
- **WHEN** 编辑器内容包含节点引用格式 `{{nodeId.property}}` 或 `"{{nodeId.property}}"`
- **THEN** 系统应将 `nodeId` 部分替换为对应节点的 `label`（中文名称）进行显示
- **AND** 属性部分 `.property` 保持不变
- **EXAMPLE**: `start-node.a` 显示为 `开始节点.a`

#### Scenario: 装饰器实时更新
- **WHEN** 用户编辑内容时
- **THEN** 装饰器应立即响应内容变化
- **AND** 装饰范围应精确匹配引用的节点ID

#### Scenario: 无对应节点时的处理
- **WHEN** 引用格式中的节点ID在当前图中不存在
- **THEN** 应忽略该引用，不进行装饰处理

#### Scenario: 装饰器性能要求
- **WHEN** 装饰器更新时
- **THEN** 应使用 `deltaDecorations` 进行增量更新
- **AND** 避免每次重新创建所有装饰器

### Requirement: 视觉显示效果
装饰后的文本显示应满足以下要求。

#### Scenario: 装饰样式
- **WHEN** 装饰器应用时
- **THEN** 被装饰的节点ID部分应使用特殊颜色或样式显示
- **AND** 样式应与编辑器主题协调

#### Scenario: 复制操作不受影响
- **WHEN** 用户复制编辑器内容时
- **THEN** 复制的应该是原始文本（英文节点ID）
- **AND** 不是装饰后的中文显示

### Requirement: 多节点支持
系统应支持多个不同的上游节点引用同时存在。

#### Scenario: 多个不同节点引用
- **WHEN** 内容包含多个不同节点的引用
- **THEN** 每个引用应独立装饰
- **AND** 装饰内容应与各自的节点名称对应

#### Scenario: 同一节点的多次引用
- **WHEN** 同一节点被多次引用
- **THEN** 所有引用位置都应被正确装饰

## MODIFIED Requirements

### Requirement: JsonEditorWithRef 组件
组件应新增装饰器相关的 composable 调用和逻辑。

#### Scenario: 装饰器初始化
- **WHEN** 编辑器 ready 时
- **THEN** 应初始化装饰器管理逻辑

#### Scenario: 内容变化响应
- **WHEN** 编辑器内容变化时
- **THEN** 应触发装饰器更新

## REMOVED Requirements
无
