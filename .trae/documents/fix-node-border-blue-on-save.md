# 修复计划：保存配置弹窗后节点边框变蓝问题

## 问题分析

### 问题现象
当用户保存配置弹窗后，节点边框会变蓝（选中状态样式），但用户期望保存后节点应该取消选中状态。

### 问题根因
1. **双重状态管理**：系统存在两套选中状态管理机制：
   - **LogicFlow 内部状态**：`model.isSelected` - LogicFlow 框架自己维护的节点选中状态
   - **应用层状态**：`flowStore.selectedNode` - Pinia store 中维护的选中节点数据

2. **状态不同步**：
   - 点击节点时：`node:click` 事件触发 → LogicFlow 内部设置 `isSelected = true` → 应用层调用 `selectNode(data)`
   - 保存配置后：应用层调用 `selectNode(null)` 清除应用状态 → **但 LogicFlow 内部的 `isSelected` 未被清除**

3. **边框样式来源**：
   - 在 [BaseNodeView.ts:118](file:///Users/jackxu/Desktop/code/vue/workflow/src/nodes/base/BaseNodeView.ts#L118) 中，边框颜色由 `model.isSelected` 决定：
     ```typescript
     border: 2px solid ${isSelected ? '#1890ff' : style.stroke};
     ```
   - 由于 LogicFlow 内部的 `isSelected` 未清除，所以边框保持蓝色

## 解决方案

在关闭配置弹窗时，同时清除 LogicFlow 内部的选中状态。

### 修改文件

#### 1. `src/App.vue` - 修改 `handleNodeUpdate` 函数

在保存配置后关闭弹窗前，调用 LogicFlow 的 `clearSelectElements()` 方法清除选中状态。

**修改位置**：第 104-106 行

**修改内容**：
```typescript
const handleNodeUpdate = (updatedNode: any) => {
  selectNode(updatedNode)
  // 清除 LogicFlow 内部的选中状态，避免节点边框保持蓝色
  lf.value?.clearSelectElements()
}
```

#### 2. `src/App.vue` - 修改关闭弹窗逻辑

当用户点击关闭按钮或取消时，也需要清除 LogicFlow 的选中状态。

**修改位置**：第 117 行的 `@close="selectNode(null)"`

**修改内容**：创建一个专门的关闭处理函数，同时清除两种选中状态。

### 详细修改步骤

1. **添加关闭处理函数**：
```typescript
const handleConfigClose = () => {
  selectNode(null)
  // 清除 LogicFlow 内部的选中状态
  lf.value?.clearSelectElements()
}
```

2. **更新模板中的事件绑定**：
```vue
<NodeConfig
  :open="!!selectedNode"
  :node="selectedNode"
  :lf="lf as any"
  @close="handleConfigClose"
  @update="handleNodeUpdate"
/>
```

3. **更新 `handleNodeUpdate` 函数**：
```typescript
const handleNodeUpdate = (updatedNode: any) => {
  selectNode(updatedNode)
  // 保存后节点保持选中状态是合理的，但需要确保 LogicFlow 内部状态同步
  // 这里不需要调用 clearSelectElements，因为保存后节点应该保持选中
}
```

### 实际修复方案

经过进一步分析，问题的核心是：
- 保存配置后，`emit('close')` 被调用 → 触发 `selectNode(null)` → 弹窗关闭
- 但 LogicFlow 内部的节点 `isSelected` 状态未被清除

**最终修复**：在 `handleConfigClose` 函数中同时清除两种选中状态。

## 测试验证

1. 点击节点打开配置弹窗
2. 修改配置并保存
3. 验证弹窗关闭后节点边框恢复原色（非蓝色）
4. 验证再次点击节点时，边框正常变蓝
