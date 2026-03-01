# 修复开关节点条件变化时连接线错位问题计划

## 问题描述
开关节点（Switch Node）在添加或删除条件规则时，连接线没有跟随锚点位置变化而调整，仍然停留在原来的位置。

## 问题根因分析

经过代码分析，发现问题原因如下：

1. **锚点位置已更新**：当前实现中，`SwitchLogicNodeModel` 的 `anchors` getter 会返回最新的锚点位置（基于当前 `this.height` 计算）

2. **边缓存了锚点位置**：LogicFlow 的边（连接线）在创建时记录了起始锚点和结束锚点的位置。当锚点位置变化后，边不会自动重新获取新的锚点坐标

3. **缺少触发边更新的机制**：需要在锚点位置变化时，显式地更新连接到该节点的所有边的端点位置

## 解决方案

### 步骤1：获取连接到节点的边
在 `SwitchLogicNodeModel` 中添加方法获取所有连接到该节点的边：
- 使用 `this.graphModel.edges` 获取所有边
- 筛选出 `sourceNodeId` 或 `targetNodeId` 为当前节点 ID 的边

### 步骤2：更新边的端点
当锚点位置变化时，更新相关边的端点：
- 对于作为源节点的边，更新 `startPoint`
- 对于作为目标节点的边，更新 `endPoint`

### 步骤3：触发更新
在 `onHeightChange` 方法中：
1. 更新 `this.height`
2. 调用方法更新所有相关边的端点
3. 触发视图重绘

## 实施步骤

### Step 1: 修改 SwitchLogicNodeModel
文件：`src/nodes/logic/index.ts`

1. 添加 `updateConnectedEdges` 方法，用于更新所有连接到该节点的边
2. 修改 `onHeightChange` 方法，在高度变化后调用 `updateConnectedEdges`

```typescript
onHeightChange(newHeight: number): void {
  this.height = newHeight
  this.updateConnectedEdges()
}

private updateConnectedEdges(): void {
  const allEdges = this.graphModel.edges
  const nodeId = this.id

  allEdges.forEach((edge: any) => {
    if (edge.sourceNodeId === nodeId) {
      const anchorIndex = edge.sourceAnchorId
      const newAnchor = this.anchors.find(a => a.id === anchorIndex)
      if (newAnchor) {
        edge.updateStartPoint({ x: newAnchor.x, y: newAnchor.y })
      }
    }
    if (edge.targetNodeId === nodeId) {
      const anchorIndex = edge.targetAnchorId
      const newAnchor = this.anchors.find(a => a.id === anchorIndex)
      if (newAnchor) {
        edge.updateEndPoint({ x: newAnchor.x, y: newAnchor.y })
      }
    }
  })
}
```

### Step 2: 验证
1. 运行 `pnpm run lint` 确保代码风格正确
2. 运行 `pnpm run test` 确保测试通过

## 预期结果
- 当开关节点的条件规则增加或减少时
- 节点高度自动调整
- 锚点位置自动更新
- 所有连接到该节点的边的端点自动跟随锚点新位置
- 视觉上连接线正确连接到新的锚点位置
