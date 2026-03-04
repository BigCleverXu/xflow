# 变量编辑器表单顶部对齐样式调整计划

## 问题分析

当前变量编辑器组件（InputVariableItem 和 OutputVariableItem）的布局使用 `items-center`，当输入框显示错误提示时，由于错误提示占用额外高度，导致变量名输入框与其他组件（类型、必填等）不对齐。

## 实施方案

### 1. 调整 InputVariableItem 组件样式

**文件**: `src/components/InputVariableItem.vue`

**修改内容**:
- 将变量行外层的 `items-center` 改为 `items-start`，确保顶部对齐
- 保持错误提示在输入框下方显示

**具体步骤**:
```vue
<!-- 第134行 -->
<div :style="indentStyle" class="flex items-start gap-1.5 py-1.5 border-b border-gray-100 hover:bg-gray-50/50 transition-colors group">
```

### 2. 调整 OutputVariableItem 组件样式

**文件**: `src/components/OutputVariableItem.vue`

**修改内容**:
- 将变量行外层的 `items-center` 改为 `items-start`，确保顶部对齐
- 保持错误提示在输入框下方显示

**具体步骤**:
```vue
<!-- 第219行 -->
<div :style="indentStyle" class="flex items-start gap-1.5 py-1.5 border-b border-gray-100 hover:bg-gray-50/50 transition-colors group">
```

## 预期效果

1. ✅ 无论是否显示错误提示，变量行的所有表单组件（变量名、类型、必填/来源等）都保持顶部对齐
2. ✅ 错误提示仍然显示在输入框下方，提供清晰的视觉反馈
3. ✅ 整体布局更加整齐美观

## 注意事项

1. 只需要修改两个文件中的变量行外层容器
2. 将 `items-center` 改为 `items-start` 即可解决问题
3. 不需要修改其他布局代码
