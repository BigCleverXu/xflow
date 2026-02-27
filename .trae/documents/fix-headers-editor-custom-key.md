# 修复计划：请求头自定义键名时无法选择上游节点属性或输入固定值

## 问题分析

在 `HeadersEditor.vue` 组件中，当用户选择"自定义..."作为请求头键名时，无法显示属性选择器或固定值输入框。

**根本原因**：`isCustomHeader(header.key)` 函数在 `header.key` 为空字符串时返回 `false`，导致模板中的条件 `v-if="isCustomHeader(header.key)"` 不满足，无法显示自定义值的编辑区域。

```typescript
const isCustomHeader = (key: string) => {
  return key && !PRESET_HEADERS.some(p => p.key === key)
}
```

当用户选择"自定义..."时，代码会设置 `header.key = ''`，此时 `isCustomHeader('')` 返回 `false`，因此不显示自定义值的编辑区域。

## 修复方案

将模板中的条件从 `isCustomHeader(header.key)` 改为 `!header.isPreset`，这样：
- 选择预设请求头时：`isPreset = true`，显示预设值的下拉菜单
- 选择"自定义..."时：`isPreset = false`，显示自定义值的编辑区域（节点属性选择器或固定值输入框）

## 修改文件

- `src/components/HeadersEditor.vue`

## 修改内容

将以下模板条件：
```vue
<div v-if="isCustomHeader(header.key)" class="flex items-center gap-1">
```

修改为：
```vue
<div v-if="!header.isPreset" class="flex items-center gap-1">
```

同样，非编辑状态下显示"自定义"标签的条件也改为 `!header.isPreset`。
