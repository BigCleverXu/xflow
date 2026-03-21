# FlowToolbar.vue Tooltip 组件改造计划

## 目标
将 FlowToolbar.vue 中所有使用原生 `title` 属性的按钮替换为项目的 Tooltip 组件。

## 当前实现分析
FlowToolbar.vue 中的工具栏按钮使用 `title` 属性提供提示，例如：
```vue
<Button title="放大" ...>
  <ZoomIn class="h-4 w-4" />
</Button>
```

## 目标实现
参考项目中现有的 Tooltip 使用模式（如 NodeConfigHeader.vue），将按钮包装在 Tooltip 组件中：
```vue
<TooltipProvider>
  <Tooltip>
    <TooltipTrigger as-child>
      <Button ...>
        <ZoomIn class="h-4 w-4" />
      </Button>
    </TooltipTrigger>
    <TooltipContent side="top" align="center">
      放大
    </TooltipContent>
  </Tooltip>
</TooltipProvider>
```

## 实施步骤

### Step 1: 导入 Tooltip 相关组件
在 FlowToolbar.vue 的 script setup 中添加：
```typescript
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from '@/components/ui/tooltip'
```

### Step 2: 识别所有需要改造的按钮
工具栏中有以下按钮使用 title 属性：
1. 放大 (ZoomIn) - line 119-127
2. 缩小 (ZoomOut) - line 128-136
3. 适应视图 (Maximize) - line 137-145
4. 框选模式 (SquareDashedMousePointer) - line 147-160
5. 删除选中 (Eraser) - line 161-169
6. 执行日志 (FileText) - line 171-184
7. 小地图 (Map) - line 186-199
8. 自动布局 (Grid3x3) - line 201-215
9. 清空画布 (BrushCleaning) - line 217-239

### Step 3: 将 TooltipProvider 添加到模板
在工具栏外层添加一个 TooltipProvider 包装所有工具栏按钮。

### Step 4: 逐个替换按钮
将每个使用 `title` 属性的按钮替换为 Tooltip 组件结构，保持原有的点击事件和样式不变。

## 注意事项
- TooltipProvider 只需要一个，可以包裹整个工具栏按钮区域
- TooltipContent 使用 `side="top"` 让提示显示在按钮上方
- 保持原有的 `:class` 动态样式绑定
- 保持原有的 `:disabled` 状态绑定
- 使用 `as-child` 确保 TooltipTrigger 不会渲染额外的 DOM 元素