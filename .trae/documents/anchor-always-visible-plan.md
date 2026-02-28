# 实现锚点一直常显功能

## 需求来源
根据 GitHub Issue #1085，需要实现节点锚点一直常显的功能。

## 技术分析

通过分析 LogicFlow 源码，发现锚点显示的关键逻辑在 `BaseNode.js` 的 `getAnchors` 方法中：

```javascript
if (isHitable && (isSelected || isShowAnchor) && !isDragging) {
  // 渲染锚点
}
```

锚点显示条件：
1. `isHitable` - 节点可交互
2. `isSelected || isShowAnchor` - 节点被选中 **或者** `isShowAnchor` 为 true
3. `!isDragging` - 节点不在拖拽中

**关键发现**：`isShowAnchor` 是 `BaseNodeModel` 的属性，可以通过 `setIsShowAnchor(true)` 方法设置，使锚点在节点未被选中时也一直显示。

## 实现方案

### 方案一：在基类中默认开启（推荐）
在 `BaseNodeModel` 和 `BaseHtmlNodeModel` 的 `initNodeData` 方法中调用 `this.setIsShowAnchor(true)`，使所有继承的节点默认显示锚点。

### 方案二：通过 LogicFlow 配置
在 LogicFlow 初始化后，通过事件监听或 API 调用设置所有节点的 `isShowAnchor`。

## 实施步骤

### 步骤 1：修改 BaseNodeModel
在 `src/nodes/base/BaseNodeModel.ts` 的 `initNodeData` 方法中添加：
```typescript
this.setIsShowAnchor(true)
```

### 步骤 2：修改 BaseHtmlNodeModel
在 `src/nodes/base/BaseHtmlNodeModel.ts` 的 `initNodeData` 方法中添加：
```typescript
this.setIsShowAnchor(true)
```

### 步骤 3：修改 StartNodeModel 和 EndNodeModel
检查 `src/nodes/base/StartNodeModel.ts` 和 `src/nodes/base/EndNodeModel.ts`，确保它们也继承并应用了锚点常显设置。

### 步骤 4：运行测试验证
执行 `pnpm run test` 确保修改不会破坏现有功能。

### 步骤 5：手动验证
启动开发服务器 `pnpm run serve`，在浏览器中验证锚点是否一直显示。

## 影响范围

- `src/nodes/base/BaseNodeModel.ts`
- `src/nodes/base/BaseHtmlNodeModel.ts`

## 注意事项

1. 锚点常显可能会增加视觉复杂度，需要确保 UI 仍然清晰
2. 拖拽时锚点会自动隐藏（`!isDragging` 条件），这是正常行为
3. 如果需要动态控制锚点显隐，可以通过 `lf.getNodeModel(id).setIsShowAnchor(false)` 关闭
