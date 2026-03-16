# 移除 VariableField 递归渲染计划

## 问题分析

用户指出 VariableField.vue 中的递归渲染（第 385-397 行）可能没有必要。

### 当前逻辑

```vue
<div
  v-if="hasChildren && expandedChildren"
  class="mt-3 space-y-3 pl-4 border-l-2 border-gray-100"
>
  <VariableField
    v-for="child in variable.children"
    :key="child.id"
    :variable="child"
    :model-value="child.value"
    :depth="depth + 1"
    @update:model-value="(v: any) => emit('update:modelValue', v)"
  />
</div>
```

### hasChildren 条件

```ts
const hasChildren = computed(() => {
  return !!(
    props.variable.children &&
    props.variable.children.length > 0 &&
    props.variable.type !== DataType.OBJECT &&
    props.variable.type !== DataType.ARRAY
  )
})
```

### 分析

1. **OBJECT/ARRAY 类型**：使用 Monaco 编辑器，用户直接输入 JSON 字符串，不需要子属性渲染
2. **STRING/NUMBER/BOOLEAN 类型**：有对应的输入组件（Input、Select），不需要子属性
3. **children 属性的实际用途**：
   - 从测试用例看，children 主要用于 OBJECT 类型的嵌套属性
   - 但 OBJECT 类型被 hasChildren 条件排除了
   - 所以在 InputVariablesDialog 的上下文中，基本类型的 children 属性实际上不会被渲染

### 问题

1. 递归渲染的子属性值更新没有正确传递回父组件
2. 子属性的 `model-value` 是 `child.value`，但更新时只是 emit 给父 VariableField，没有更新到 `localVariables`
3. 这个递归逻辑在实际使用中可能从未被触发过

## 实施步骤

### 步骤 1：移除递归渲染代码
- 删除 VariableField.vue 中的递归渲染部分（第 385-397 行）
- 删除相关的 `expandedChildren`、`toggleExpand` 状态和方法
- 删除 `hasChildren` 计算属性
- 删除展开按钮的模板代码

### 步骤 2：更新 InputVariablesDialog.vue
- 移除 `isVariableValid` 函数中对子属性的验证逻辑
- 移除 `requiredCount` 和 `filledCount` 中对子属性的计数逻辑
- 移除 `handleConfirm` 中对子属性的处理逻辑

### 步骤 3：验证
- 运行 `pnpm run typecheck`
- 运行 `pnpm run lint`
- 启动开发服务器进行手动测试

## 预期结果

- 代码更简洁，移除了不必要的递归逻辑
- 表单功能保持正常（因为递归逻辑实际上从未被使用）
- 减少潜在的 bug（子属性值更新不正确的问题）
