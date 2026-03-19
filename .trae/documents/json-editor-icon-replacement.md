# JsonEditorWithRef 图标组件化优化计划

## 问题描述
当前 `JsonEditorWithRef.vue` 组件中使用了内联 SVG 图标，不符合项目规范。应按照 `EditorToolbar.vue` 的方式使用 `lucide-vue-next` 图标库。

## 解决方案
将内联 SVG 图标替换为 lucide-vue-next 组件，保持与 EditorToolbar.vue 一致的图标使用方式。

## 实现步骤

### 步骤1：修改导入语句
在脚本部分添加需要的图标导入：
```typescript
import {
  Undo2,
  Redo2,
  Maximize2,
  Minimize2,
  Loader2,
  Code2,
} from 'lucide-vue-next'
```

### 步骤2：替换模板中的内联 SVG
将以下内联 SVG 替换为 lucide-vue-next 组件：

| 功能 | 原内联SVG | 替换为 |
|------|-----------|--------|
| 格式化 | `<svg><polyline>...` | `<Code2>` |
| 撤销 | `<svg><path>...` | `<Undo2>` |
| 重做 | `<svg><path>...` | `<Redo2>` |
| 最大化 | `<svg><path>...` | `<Maximize2>` |
| 还原 | `<svg><path>...` | `<Minimize2>` |

### 步骤3：验证修改
- 运行类型检查
- 运行代码规范检查

## 代码修改位置
- 文件：`d:\self\test-node-red\src\components\ui\monaco-editor\JsonEditorWithRef.vue`

## 具体替换对照

### 格式化按钮
```vue
<!-- 修改前 -->
<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <polyline points="16 18 22 12 16 6" />
  <polyline points="8 6 2 12 8 18" />
</svg>

<!-- 修改后 -->
<Code2 class="h-3.5 w-3.5" />
```

### 撤销按钮
```vue
<!-- 修改前 -->
<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M3 7v6h6" />
  <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
</svg>

<!-- 修改后 -->
<Undo2 class="h-3.5 w-3.5" />
```

### 重做按钮
```vue
<!-- 修改前 -->
<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M21 7v6h-6" />
  <path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7" />
</svg>

<!-- 修改后 -->
<Redo2 class="h-3.5 w-3.5" />
```

### 最大化/还原按钮
```vue
<!-- 修改前 -->
<svg v-if="isMaximized" ...>...</svg>
<svg v-else ...>...</svg>

<!-- 修改后 -->
<Minimize2 v-if="isMaximized" class="h-3.5 w-3.5" />
<Maximize2 v-else class="h-3.5 w-3.5" />
```
