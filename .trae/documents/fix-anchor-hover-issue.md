# 修复锚点在鼠标移出时消失的问题

## 问题分析

在 LogicFlow 源码 `BaseNodeModel.js` 第 716-720 行发现：

```javascript
BaseNodeModel.prototype.setHovered = function (flag) {
    if (flag === void 0) { flag = true; }
    this.isHovered = flag;
    this.setIsShowAnchor(flag);  // 问题根源！
};
```

当鼠标移出节点时：
1. `setHovered(false)` 被调用
2. 内部调用 `setIsShowAnchor(false)`
3. 导致锚点被隐藏

## 解决方案

在自定义的 `BaseNodeModel` 和 `BaseHtmlNodeModel` 中重写 `setHovered` 方法，使其不改变 `isShowAnchor` 的值，保持锚点一直显示。

## 实施步骤

### 步骤 1：修改 BaseNodeModel.ts
重写 `setHovered` 方法，只更新 `isHovered` 状态，不调用 `setIsShowAnchor`：

```typescript
setHovered(flag: boolean = true): void {
  this.isHovered = flag
}
```

### 步骤 2：修改 BaseHtmlNodeModel.ts
同样重写 `setHovered` 方法：

```typescript
setHovered(flag: boolean = true): void {
  this.isHovered = flag
}
```

### 步骤 3：运行 lint 检查
执行 `pnpm run lint` 确保代码正确。

## 影响范围

- `src/nodes/base/BaseNodeModel.ts`
- `src/nodes/base/BaseHtmlNodeModel.ts`

## 注意事项

- 重写 `setHovered` 后，锚点将不再随 hover 状态变化
- 节点的 hover 效果（如高亮边框）仍然正常工作，因为 `isHovered` 状态仍会被正确设置
