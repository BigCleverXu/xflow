# 替换工作流列表表格默认 Tooltip 为 shadcn-vue Tooltip 组件

## 问题描述
WorkflowList.vue 表格中的描述列仍然使用原生 HTML `:title` 属性显示 tooltip，需要替换为 shadcn-vue 的 Tooltip 组件以保持 UI 风格一致性。

## 当前状态
- 操作按钮列已使用 shadcn-vue Tooltip 组件
- 描述列仍使用原生 `:title="workflow.description || ''"`

## 修改计划

### 步骤 1: 修改描述列 tooltip
文件: `src/views/WorkflowList.vue`

将第105-107行从:
```vue
<TableCell class="max-w-xs">
  <span class="text-muted-foreground truncate block" :title="workflow.description || ''">{{ workflow.description || '-' }}</span>
</TableCell>
```

替换为:
```vue
<TableCell class="max-w-xs">
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger as-child>
        <span class="text-muted-foreground truncate block">{{ workflow.description || '-' }}</span>
      </TooltipTrigger>
      <TooltipContent v-if="workflow.description">
        <p>{{ workflow.description }}</p>
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
</TableCell>
```

### 步骤 2: 验证修改
- 确认 Tooltip 组件已导入（已在第224行导入）
- 运行 lint 检查确保代码无错误

## 预期结果
- 描述列的 tooltip 将使用 shadcn-vue 样式
- 仅在描述有值时显示 tooltip
- 代码通过 lint 检查
