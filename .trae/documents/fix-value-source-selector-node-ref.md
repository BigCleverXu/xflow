# ValueSourceSelector 节点引用功能优化计划

## 问题分析

当前条件渲染逻辑：
```vue
<!-- 条件1: NodeRefEditor -->
v-else-if="modelValue.valueType === 'fixed' && useNodeInput && enableTemplate"

<!-- 条件2: UpstreamNodeSelector with Input -->
v-else-if="modelValue.valueType === 'fixed' && !useNodeInput"
```

问题：当 `enableTemplate = false` 时，即使 `useNodeInput = true`，也会降级到普通 Input，失去了节点引用能力。

## 修复方案

修改条件逻辑，确保 NodeRefEditor 在 `useNodeInput = true` 时始终可用：

### 新的渲染条件（按顺序）

1. **布尔值选择**：`shouldShowBooleanSelect` → Select 组件
2. **数值输入**：`shouldShowNumberInput` → Input number
3. **富文本编辑器**：`modelValue.valueType === 'fixed' && useNodeInput` → NodeRefEditor
4. **普通输入模式**：`modelValue.valueType === 'fixed' && !useNodeInput`
   - `enableTemplate = true` → UpstreamNodeSelector 带变量插入按钮
   - `enableTemplate = false` → 普通 Input（无节点引用）
5. **节点选择模式**：`modelValue.valueType === 'node'` → UpstreamNodeSelector

## 实施步骤

1. 修改 NodeRefEditor 的 `v-else-if` 条件，移除 `&& enableTemplate`
2. 修改 UpstreamNodeSelector 的 `v-else-if` 条件，添加 `&& enableTemplate`
3. 运行 lint 和 typecheck 验证

## 验证清单
- [ ] NodeRefEditor 在 `useNodeInput = true` 时始终显示
- [ ] 普通模式下 `enableTemplate = true` 仍支持变量插入
- [ ] 普通模式下 `enableTemplate = false` 保持普通 Input
- [ ] lint 检查通过
- [ ] typecheck 检查通过
