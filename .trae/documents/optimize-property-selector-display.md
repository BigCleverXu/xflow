# 优化属性选择器显示类型标签

## 问题分析

当前属性选择器在下拉列表中只显示属性名称，没有显示属性的数据类型。用户希望在选择器中显示属性的数据类型标签（如 string, number, object）。

### 现有代码
- `CascaderOption` 接口已包含 `dataType` 字段
- `buildNestedOptions` 和 `buildPropertyOptions` 函数已正确设置 `dataType`
- 模板中未显示类型标签

## 修复方案

在 `BodyParamsEditor.vue` 的下拉选项模板中添加类型标签显示。

### 修改位置
`src/components/BodyParamsEditor.vue` 第343-360行的选项渲染部分

### 修改内容
```vue
<div
  v-for="option in getCurrentLevelOptions(param.id)"
  :key="option.value"
  :class="cn(
    'flex items-center justify-between px-2 py-1.5 text-sm rounded cursor-pointer',
    'hover:bg-accent hover:text-accent-foreground'
  )"
  @click="handleOptionClick(param.id, option)"
>
  <div class="flex items-center gap-2 flex-1 min-w-0">
    <span class="truncate">{{ option.label }}</span>
    <!-- 新增：类型标签 -->
    <span 
      v-if="option.dataType" 
      :class="cn(
        'px-1.5 py-0.5 text-xs rounded shrink-0',
        getTypeLabelClass(option.dataType)
      )"
    >
      {{ getTypeLabel(option.dataType) }}
    </span>
  </div>
  <ChevronRight
    v-if="option.children && option.children.length > 0"
    class="w-4 h-4 opacity-50 shrink-0"
  />
</div>
```

### 新增辅助函数
```typescript
const getTypeLabel = (dataType: DataType): string => {
  const labels: Record<DataType, string> = {
    [DataType.STRING]: 'string',
    [DataType.NUMBER]: 'number',
    [DataType.BOOLEAN]: 'boolean',
    [DataType.OBJECT]: 'object',
    [DataType.ARRAY]: 'array',
    [DataType.ANY]: 'any',
    [DataType.NULL]: 'null',
    [DataType.UNDEFINED]: 'undefined',
    [DataType.FILE]: 'file',
  }
  return labels[dataType] || 'any'
}

const getTypeLabelClass = (dataType: DataType): string => {
  const classes: Record<DataType, string> = {
    [DataType.STRING]: 'bg-green-100 text-green-700',
    [DataType.NUMBER]: 'bg-blue-100 text-blue-700',
    [DataType.BOOLEAN]: 'bg-purple-100 text-purple-700',
    [DataType.OBJECT]: 'bg-orange-100 text-orange-700',
    [DataType.ARRAY]: 'bg-yellow-100 text-yellow-700',
    [DataType.ANY]: 'bg-gray-100 text-gray-700',
    [DataType.NULL]: 'bg-gray-100 text-gray-700',
    [DataType.UNDEFINED]: 'bg-gray-100 text-gray-700',
    [DataType.FILE]: 'bg-pink-100 text-pink-700',
  }
  return classes[dataType] || 'bg-gray-100 text-gray-700'
}
```

## 修改文件
- `src/components/BodyParamsEditor.vue` - 添加类型标签显示

## 验证步骤
1. 打开HTTP请求节点配置面板
2. 点击请求体参数的值来源选择器
3. 确认每个属性旁边显示类型标签
4. 确认不同类型有不同的颜色样式
