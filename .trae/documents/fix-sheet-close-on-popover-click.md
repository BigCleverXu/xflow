# 修复选择对象类型节点时配置弹窗关闭问题

## 问题分析

### 问题现象
当用户在级联选择器中选择对象类型的节点时，NodeConfig 配置弹窗会意外关闭。

### 根本原因
1. NodeConfig.vue 使用 Sheet 组件（基于 reka-ui Dialog）作为配置弹窗
2. 级联选择器使用 Popover 组件（基于 reka-ui Popover）显示选项列表
3. Popover 内容通过 Portal 渲染到 DOM 树的其他位置（不在 Sheet 内部）
4. 当用户点击 Popover 中的选项时，触发了 Sheet 的 `interactOutside` 事件
5. `handleInteractOutside` 函数只阻止了点击 LogicFlow 元素时关闭，没有阻止点击 Popover 内容

### 相关代码位置
- [NodeConfig.vue:122-131](file:///d:/self/test-node-red/src/components/NodeConfig.vue#L122-L131) - `handleInteractOutside` 函数

```ts
const handleInteractOutside = (event: any) => {
  const target = event.target as HTMLElement
  if (target) {
    const isLogicFlowElement = target.closest('.lf-container, .lf-canvas, .lf-node, .lf-graph')
    if (isLogicFlowElement) {
      event.preventDefault()
      return
    }
  }
}
```

## 修复方案

### 方案：扩展 `handleInteractOutside` 检查范围

在 `handleInteractOutside` 函数中增加对 Portal 内容的检查，包括：
- Popover 内容（`[data-radix-popper-content-wrapper]`）
- Select 内容（`[role="listbox"]`）
- 其他 Dialog/Sheet 内容

### 修改后的代码

```ts
const handleInteractOutside = (event: any) => {
  const target = event.target as HTMLElement
  if (target) {
    // 检查是否点击了 LogicFlow 元素
    const isLogicFlowElement = target.closest('.lf-container, .lf-canvas, .lf-node, .lf-graph')
    if (isLogicFlowElement) {
      event.preventDefault()
      return
    }
    
    // 检查是否点击了 Portal 内容（Popover、Select、Dialog 等）
    const isPortalContent = target.closest(
      '[data-radix-popper-content-wrapper], [role="listbox"], [role="dialog"], [data-state="open"]'
    )
    if (isPortalContent) {
      event.preventDefault()
      return
    }
  }
}
```

## 实施步骤

1. **修改 NodeConfig.vue** - 扩展 `handleInteractOutside` 函数
2. **运行测试** - 确保修改不影响现有功能
3. **手动验证** - 测试选择对象类型节点时弹窗不再关闭

## 影响范围

- 仅影响 NodeConfig.vue 文件
- 不影响其他组件
- 不影响现有功能

## 风险评估

| 风险项 | 等级 | 说明 |
|--------|------|------|
| 功能回归 | 低 | 仅扩展检查范围，不改变现有逻辑 |
| 用户体验 | 低 | 改进后交互更稳定 |
