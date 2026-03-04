# 修复框选按钮页面刷新后状态不一致问题

## 问题描述

顶部工具栏的框选按钮，点击后有框选功能，但是页面刷新后框选按钮还是选中状态但是没有选中功能。

## 问题根源分析

1. **状态持久化**: `isSelectionMode` 状态通过 `pinia-plugin-persistedstate` 持久化到 localStorage
2. **状态恢复**: 页面刷新后，`isSelectionMode` 从 localStorage 恢复为 `true`（如果之前开启了框选模式）
3. **LogicFlow 实例重建**: LogicFlow 实例是重新初始化的，框选功能默认是关闭的
4. **状态不一致**: 按钮显示为选中状态（因为 `isSelectionMode` 是 `true`），但 LogicFlow 的框选功能实际上是关闭的

## 修复方案

在 LogicFlow 初始化完成后，检查 `isSelectionMode` 状态，如果是 `true`，则调用 `lf.openSelectionSelect()` 来恢复框选功能。

## 修改文件

### `src/composables/useLogicFlow.ts`

在 `initLogicFlow` 函数中，LogicFlow 实例初始化完成后，添加状态恢复逻辑：

```typescript
// 在 lfInstance.value = lf 之后添加
if (appStore.isSelectionMode) {
  lf.openSelectionSelect()
}
```

## 实施步骤

1. 编辑 `src/composables/useLogicFlow.ts` 文件
2. 在 `initLogicFlow` 函数中，`lfInstance.value = lf` 语句之后添加状态恢复逻辑
3. 测试验证修复效果
