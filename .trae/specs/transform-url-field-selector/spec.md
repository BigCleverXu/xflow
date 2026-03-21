# UrlFieldSelector 改造 Spec

## Why
当前 UrlFieldSelector 使用原生 Input 组件，用户输入 URL 时插入节点属性引用会显示 `{{nodeId.fieldPath}}` 格式，视觉上不够直观。需要改造为使用 contenteditable 的可编辑 div，插入节点属性时显示为不可编辑的 span 标签，展示节点的中文路径。

## What Changes
- 将 Input 组件替换为带 contenteditable 的 div
- 节点属性引用改为 span 标签展示，contenteditable="false"
- 删除引用时整个 span 标签一起删除
- 插入 span 不影响正常文字输入

## Impact
- Affected specs: http-params 组件
- Affected code: `src/components/http-params/UrlFieldSelector.vue`

## ADDED Requirements

### Requirement: Contenteditable 可编辑 div
系统 SHALL 提供使用 contenteditable 属性实现的可编辑 div，替代原有 Input 组件。

#### Scenario: 文本输入
- **WHEN** 用户在 div 中输入文字
- **THEN** 文字正常显示，输入位置正确

#### Scenario: 触发节点选择器
- **WHEN** 用户输入 `{` 或 `{{`
- **THEN** 弹出 UpstreamNodeSelector 选择器

### Requirement: 节点属性 span 标签
系统 SHALL 在插入节点属性时，在光标位置插入不可编辑的 span 标签。

#### Scenario: 插入节点引用
- **WHEN** 用户选择节点属性
- **THEN** 在光标位置插入 `<span contenteditable="false" class="node-ref" data-node-id="xxx" data-field-path="xxx">节点中文标签.属性路径</span>`
- **AND** span 标签内文字不可编辑

### Requirement: 删除 span 标签
系统 SHALL 在用户删除节点引用时，整个 span 标签一起删除。

#### Scenario: Backspace 删除 span 前
- **WHEN** 光标在 span 内容后面，用户按 Backspace
- **THEN** 整个 span 标签被删除

#### Scenario: Delete 删除 span 后
- **WHEN** 光标在 span 内容前面，用户按 Delete
- **THEN** 整个 span 标签被删除

### Requirement: 输入不影响
系统 SHALL 确保插入 span 标签不影响正常文字输入。

#### Scenario: 插入后继续输入
- **WHEN** 插入 span 后继续输入文字
- **THEN** 文字在 span 后面正常输入
