# 可复用节点引用编辑器组件 Spec

## Why
当前 UrlFieldSelector.vue 中的 contenteditable div 输入框功能完整，但与具体业务高度耦合。需要在保留所有功能和交互逻辑的前提下，将其提取为独立可复用组件，并确保节点属性显示中文名称。

## What Changes
- 从 UrlFieldSelector.vue 提取 contenteditable div 为独立组件 NodeRefEditor.vue
- 节点属性引用显示节点中文标签而非 ID
- 组件支持灵活配置（placeholder、禁用状态、样式定制）
- 重构 UrlFieldSelector.vue 使用新组件

## Impact
- Affected specs: http-params 组件
- Affected code: `src/components/http-params/UrlFieldSelector.vue`、`src/components/common/NodeRefEditor.vue`（新建）

## ADDED Requirements

### Requirement: NodeRefEditor 组件
系统 SHALL 提供一个可复用的富文本编辑器组件，用于编辑包含节点属性引用的文本。

#### Scenario: 基本文本输入
- **WHEN** 用户在编辑器中输入文字
- **THEN** 文字正常显示，输入位置正确

#### Scenario: 触发节点选择器
- **WHEN** 用户输入 `{` 或 `{{`
- **THEN** 弹出节点选择器

#### Scenario: 插入节点引用
- **WHEN** 用户选择节点属性
- **THEN** 在光标位置插入 `<span class="node-ref">节点中文标签.属性路径</span>`
- **AND** span 标签内文字不可编辑

#### Scenario: 删除节点引用
- **WHEN** 光标在 span 边界，用户按 Backspace 或 Delete
- **THEN** 整个 span 标签被删除

### Requirement: 节点中文名称显示
系统 SHALL 在显示节点属性引用时，使用节点的中文标签（label），而非节点 ID。

#### Scenario: 显示节点引用
- **WHEN** 编辑器渲染包含节点引用的内容
- **THEN** span 标签显示为 `节点中文标签.属性路径` 格式

### Requirement: 组件配置化
系统 SHALL 提供灵活的组件配置选项。

#### Props:
- `modelValue: string` - 编辑内容（v-model）
- `upstreamNodes: UpstreamNode[]` - 上游节点列表
- `placeholder: string` - 占位符文本
- `disabled: boolean` - 是否禁用

#### Events:
- `update:modelValue` - 内容更新事件
- `select` - 节点选择事件

## MODIFIED Requirements

### Requirement: UrlFieldSelector 重构
UrlFieldSelector 组件 SHALL 使用 NodeRefEditor 组件替代原有的 contenteditable div 逻辑。

## REMOVED Requirements
- 无

## 组件接口设计

```typescript
// NodeRefEditor.vue
interface Props {
  modelValue: string
  upstreamNodes: Array<{
    id: string
    label: string
    fields?: Array<{
      path: string
      label: string
      dataType?: DataType
    }>
  }>
  placeholder?: string
  disabled?: boolean
}

interface Emits {
  (e: 'update:modelValue', value: string): void
}
```

## 使用示例

```vue
<NodeRefEditor
  v-model="content"
  :upstream-nodes="upstreamNodes"
  placeholder="输入URL或选择节点属性..."
  @select="handleNodeSelect"
/>
```