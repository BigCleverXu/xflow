# 修复 Tooltip 文本过长不换行问题

## 问题描述
当工作流描述文本过长时，Tooltip 内容没有自动换行，导致文本超出屏幕边界（如截图所示）。

## 问题原因
TooltipContent 组件默认没有设置最大宽度和自动换行样式，导致长文本在一行内无限延伸。

## 修改计划

### 方案: 添加换行样式到 TooltipContent

修改文件: `src/views/WorkflowList.vue`

将第111-113行从:
```vue
<TooltipContent v-if="workflow.description">
  <p>{{ workflow.description }}</p>
</TooltipContent>
```

替换为:
```vue
<TooltipContent v-if="workflow.description" class="max-w-xs break-words">
  <p>{{ workflow.description }}</p>
</TooltipContent>
```

### 样式说明
- `max-w-xs`: 设置最大宽度为 20rem (320px)，限制 tooltip 宽度
- `break-words`: 允许长单词/URL 在必要时换行

## 预期结果
- Tooltip 内容将限制在合理宽度内
- 长文本会自动换行显示
- 保持原有的视觉效果
