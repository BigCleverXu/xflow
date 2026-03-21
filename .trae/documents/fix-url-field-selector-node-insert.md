# UrlFieldSelector 节点插入问题修复计划

## 问题描述
当用户在 UpstreamNodeSelector 中选择节点属性后，span 标签没有正确插入到 contenteditable div 中。

## 问题分析
查看 `handleSelect` 函数（行 173-237），当用户选择节点时：

1. `window.getSelection()` 用于获取当前光标位置
2. 当 UpstreamNodeSelector 弹出时，编辑器 div 可能失去焦点
3. `window.getSelection()` 可能返回空或选择不在编辑器内
4. 这导致 `range.insertNode(frag)` 无法正确插入 span

## 修复方案

### 步骤 1: 修改 handleSelect 函数
不再依赖 `window.getSelection()` 的当前选择，而是在插入前主动将光标移到编辑器末尾：

1. 获取 `baseContent`（去掉末尾的 `{` 或 `{{`）
2. 直接将 `baseContent + span.outerHTML` 设置为 `editorRef.value.innerHTML`
3. 调用 `editorRef.value.focus()` 确保编辑器获得焦点
4. 将选择设置到编辑器内容末尾
5. 发送 `update:modelValue` 事件
6. 关闭选择器

### 步骤 2: 验证
- 运行 `pnpm run lint` 和 `pnpm run typecheck` 确保无错误
- 检查代码逻辑是否符合预期

## 改动文件
- `/Users/jackxu/Desktop/code/vue/workflow/src/components/http-params/UrlFieldSelector.vue`

## 改动位置
- `handleSelect` 函数（行 173-237）
