# JsonEditorWithRef 工具栏重构计划

## 目标
使用 `EditorToolbar.vue` 组件简化 `JsonEditorWithRef.vue` 中的重复工具栏代码，同时保留"引用上游节点"按钮的独特功能。

## 当前问题
`JsonEditorWithRef.vue` 中定义了一个与 `EditorToolbar.vue` 功能高度相似的自定义工具栏，造成代码重复。

## EditorToolbar.vue 提供的功能
- ✅ 格式化按钮（带加载状态）
- ✅ 撤销/重做按钮
- ✅ 最大化/还原按钮
- ✅ 字体大小输入
- ❌ **引用上游节点按钮**（缺失）

## JsonEditorWithRef.vue 额外功能
- ✅ 引用上游节点按钮（GitBranch）

## 重构方案

### 方案：插槽扩展
在 `EditorToolbar.vue` 中添加一个插槽用于插入额外的按钮（如引用上游节点按钮），然后在 `JsonEditorWithRef.vue` 中使用 `EditorToolbar` 并通过插槽添加引用按钮。

### 实施步骤

1. **修改 EditorToolbar.vue**
   - 在工具栏中添加一个 `<slot name="extra-actions">` 插槽
   - 插槽位置：放在撤销/重做按钮之后，最大化按钮之前

2. **修改 JsonEditorWithRef.vue**
   - 删除自定义工具栏的重复代码
   - 导入并使用 `EditorToolbar` 组件
   - 将引用上游节点按钮通过插槽插入到工具栏中

### 代码变更

#### EditorToolbar.vue 变更
```vue
<!-- 在撤销/重做按钮之后，最大化按钮之前添加插槽 -->
<div class="w-px h-4 bg-border mx-1" />

<!-- 新增插槽 -->
<slot name="extra-actions"></slot>

<!-- 如果有插槽内容，添加分隔线 -->
<div v-if="$slots['extra-actions']" class="w-px h-4 bg-border mx-1" />

<Button ... 最大化按钮 />
```

#### JsonEditorWithRef.vue 变更
```vue
<!-- 删除自定义工具栏代码，替换为 -->
<EditorToolbar
  :can-undo="canUndo"
  :can-redo="canRedo"
  :is-maximized="isMaximized"
  :is-formatting="isFormatting"
  :font-size="currentFontSize"
  @format="handleFormat"
  @undo="handleUndo"
  @redo="handleRedo"
  @toggle-maximize="handleToggleMaximize"
  @font-size-change="handleFontSizeChange"
>
  <!-- 通过插槽添加引用上游节点按钮 -->
  <template #extra-actions>
    <UpstreamNodeSelector ...>
      <Button ...>
        <GitBranch class="h-3.5 w-3.5" />
      </Button>
    </UpstreamNodeSelector>
  </template>
</EditorToolbar>
```

## 优势
1. **消除代码重复**：工具栏的基础功能（格式化、撤销、重做、最大化和字体大小）只需在一处维护
2. **保持灵活性**：通过插槽机制保留扩展能力
3. **一致性**：所有使用 EditorToolbar 的编辑器将有一致的 UI 和行为

## 验证
- TypeScript 类型检查通过
- ESLint 代码规范检查通过
- 功能测试：确保所有按钮功能正常工作
