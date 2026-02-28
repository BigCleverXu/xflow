# 修复布尔类型下拉选择器空字符串 value 错误

## 问题描述
`ValueSourceSelector.vue` 中的布尔类型下拉选择器使用了空字符串作为 `SelectItem` 的 value：
```vue
<SelectItem value="">请选择</SelectItem>
```

shadcn-vue 的 Select 组件不允许这样做，因为空字符串用于清除选择并显示 placeholder。

## 解决方案
移除空字符串的 `SelectItem`，改用特殊值 `__none__` 表示未选择状态，并在更新逻辑中正确处理。

## 实施步骤

### Step 1: 修改 ValueSourceSelector.vue 模板
将 `<SelectItem value="">请选择</SelectItem>` 改为 `<SelectItem value="__none__">请选择</SelectItem>`

### Step 2: 修改 updateBooleanValue 函数
更新函数逻辑，将 `__none__` 值转换为 `undefined`：
```typescript
const updateBooleanValue = (value: unknown) => {
  const strValue = String(value ?? '')
  if (strValue === '' || strValue === '__none__') {
    emit('update:modelValue', {
      ...props.modelValue,
      fixedValue: undefined
    })
    return
  }
  const boolValue = strValue === 'true'
  emit('update:modelValue', {
    ...props.modelValue,
    fixedValue: boolValue
  })
}
```

### Step 3: 修改 Select 的 model-value 绑定
将未定义的值映射为 `__none__`：
```vue
:model-value="modelValue.fixedValue !== undefined ? String(modelValue.fixedValue) : '__none__'"
```

## 受影响文件
- `src/components/ValueSourceSelector.vue`

## 验证
- 运行 `pnpm run lint` 检查类型
- 运行 `pnpm run test` 确保测试通过
- 手动测试布尔类型下拉选择器功能
