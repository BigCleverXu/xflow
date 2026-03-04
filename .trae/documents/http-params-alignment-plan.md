# HTTP请求参数配置表单对齐调整计划

## 问题分析

当前HTTP请求节点的三参数配置组件（AuthParamsEditor、HeadersEditor、BodyParamsEditor）使用 Table 布局，在 TableCell 中有 `space-y-1` 的容器用于放置输入框和错误提示。当错误提示出现时，该单元格高度增加，导致与其他单元格内容不对齐。

## 实施方案

### 1. 调整 AuthParamsEditor 组件

**文件**: `src/components/AuthParamsEditor.vue`

**修改内容**:
- 将 TableCell 改为使用 `align-top` 使其顶部对齐

**具体步骤**:
```vue
<!-- 第150行 -->
<TableCell class="align-top">
```

### 2. 调整 HeadersEditor 组件

**文件**: `src/components/HeadersEditor.vue`

**修改内容**:
- 将涉及 key 输入的 TableCell 改为使用 `align-top`

**具体步骤**:
```vue
<!-- 第296行 -->
<TableCell class="align-top">
```

### 3. 调整 BodyParamsEditor 组件

**文件**: `src/components/BodyParamsEditor.vue`

**修改内容**:
- 将涉及 key 输入的 TableCell 改为使用 `align-top`

**具体步骤**:
```vue
<!-- 第143行 -->
<TableCell class="align-top">
```

## 预期效果

1. ✅ 无论是否显示错误提示，Table 中的单元格都保持顶部对齐
2. ✅ 错误提示仍然显示在输入框下方，提供清晰的视觉反馈
3. ✅ 整体表格布局更加整齐美观

## 注意事项

1. 只需要在涉及 key 输入的 TableCell 上添加 `align-top` 类
2. 不需要修改其他布局代码
3. 三个组件都需要调整
