# ValueSourceSelector问题修复计划

## 问题分析

### 问题1：输入"{"选择完属性后，之前输入的"{"没有被删除
当用户输入 `{` 触发变量选择，选择属性后，`insertVariable` 函数直接在当前值后面追加 `{{nodeId.fieldPath}}`，导致结果变成 `{` + `{{nodeId.fieldPath}}` = `{ {{nodeId.fieldPath}}`，而不是预期的 `{{nodeId.fieldPath}}`。

**当前代码**：
```typescript
const insertVariable = (option: CascaderOption) => {
  const currentValue = props.modelValue.fixedValue || ''
  emit('update:modelValue', {
    ...props.modelValue,
    fixedValue: currentValue + variableRef  // 问题：直接追加
  })
}
```

**解决方案**：
在追加变量引用前，删除末尾的 `{` 或 `{{`：
```typescript
const insertVariable = (option: CascaderOption) => {
  let currentValue = props.modelValue.fixedValue || ''
  // 删除末尾的 { 或 {{
  if (currentValue.endsWith('{{')) {
    currentValue = currentValue.slice(0, -2)
  } else if (currentValue.endsWith('{')) {
    currentValue = currentValue.slice(0, -1)
  }
  emit('update:modelValue', {
    ...props.modelValue,
    fixedValue: currentValue + variableRef
  })
}
```

### 问题2：添加预览图标显示节点中文.属性
当固定值输入框中包含 `{{nodeId.fieldPath}}` 格式的变量引用时，需要显示一个预览图标，让用户可以看到实际的节点名称和属性路径。

**解决方案**：
1. 添加一个计算属性检测 `fixedValue` 中是否有变量引用
2. 添加一个预览图标（Eye 图标）
3. 点击预览图标显示解析后的预览文本

**实现代码**：
```typescript
import { Eye } from 'lucide-vue-next'

// 检测是否有变量引用
const hasVariableRef = computed((): boolean => {
  const regex = /\{\{([^}]+)\}\}/g
  return regex.test(props.modelValue.fixedValue || '')
})

// 获取预览文本
const previewText = computed((): string => {
  const value = props.modelValue.fixedValue || ''
  const regex = /\{\{([^}]+)\}\}/g
  return value.replace(regex, (match, ref) => {
    const [nodeId, ...propertyParts] = ref.trim().split('.')
    const propertyPath = propertyParts.join('.')
    const node = upstreamNodes.value.find(n => n.id === nodeId)
    if (node) {
      return `{{${node.label}.${propertyPath}}}`
    }
    return match
  })
})
```

## 实现步骤

### 步骤1：修复 insertVariable 函数
在 `insertVariable` 函数中，追加变量引用前删除末尾的 `{` 或 `{{`

### 步骤2：添加预览功能
1. 导入 `Eye` 图标
2. 添加 `hasVariableRef` 计算属性
3. 添加 `previewText` 计算属性
4. 在模板中添加预览图标和 Popover

### 步骤3：运行测试验证
