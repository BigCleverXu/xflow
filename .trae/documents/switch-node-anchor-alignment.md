# 开关节点锚点位置动态对齐方案

## 问题分析

### 当前实现

开关节点 (`SwitchLogicNodeModel`) 的锚点位置在 `getDefaultAnchor()` 方法中计算：

```typescript
getDefaultAnchor() {
  const { x, y, width, height, id } = this
  // ...
  const yPos = this.calculateAnchorY(y, height, outputIndex, totalOutputs)
  // ...
}

private calculateAnchorY(centerY, nodeHeight, index, total) {
  if (total === 1) return centerY
  const spacing = nodeHeight / (total + 1)
  return centerY - nodeHeight / 2 + spacing * (index + 1)
}
```

### 问题原因

1. **锚点位置基于节点高度均匀分布**：锚点Y坐标通过 `height / (total + 1)` 计算，与条件规则的视觉位置不对齐

2. **节点尺寸变化导致锚点偏移**：当节点内容变化导致高度改变时，锚点位置随之变化，造成连接线错位

3. **锚点与条件规则不对齐**：
   - 节点结构：header (约36px) + content (条件规则列表)
   - 每个条件规则高度约 20px
   - 锚点应该与每个条件规则的垂直中心对齐

### 节点布局结构

```
┌─────────────────────────────────┐
│  [图标] 开关              ← header (36px)
├─────────────────────────────────┤
│  条件1 == 10               ← 规则1 (20px)  → 锚点1应对齐这里
│  条件2 > 20                ← 规则2 (20px)  → 锚点2应对齐这里
│  默认                     ← 默认  (20px)  → 默认锚点应对齐这里
└─────────────────────────────────┘
```

## 解决方案

### 方案：基于条件规则位置计算锚点

将锚点Y坐标改为基于条件规则在内容区域中的相对位置计算，而非基于节点高度均匀分布。

**计算公式：**

```
锚点Y = 节点中心Y - 节点高度/2 + header高度 + 规则索引 * 规则高度 + 规则高度/2
```

**固定值定义：**
- `HEADER_HEIGHT = 36` (节点头部高度)
- `RULE_ITEM_HEIGHT = 20` (每个条件规则的高度，包含间距)
- `CONTENT_PADDING = 8` (内容区域内边距)

**修改后的锚点位置计算：**

| 锚点 | 原计算方式 | 新计算方式 |
|------|-----------|-----------|
| 输入锚点 | `(x - width/2, y)` | `(x - 固定宽度/2, y)` |
| 规则1锚点 | 基于height均匀分布 | `y - height/2 + 36 + 8 + 10` (header + padding + 半个规则高度) |
| 规则2锚点 | 基于height均匀分布 | `y - height/2 + 36 + 8 + 30` (header + padding + 1.5个规则高度) |
| 默认锚点 | 基于height均匀分布 | `y - height/2 + 36 + 8 + (n+0.5) * 20` |

## 实施步骤

### 步骤1：修改 SwitchLogicNodeModel.getDefaultAnchor() 方法

**文件：** `src/nodes/logic/index.ts`

**修改内容：**
```typescript
private static readonly HEADER_HEIGHT = 36
private static readonly RULE_ITEM_HEIGHT = 20
private static readonly CONTENT_PADDING = 8

getDefaultAnchor() {
  const { x, y, id } = this
  const fixedWidth = this.getDefaultWidth()
  const HEADER_HEIGHT = SwitchLogicNodeModel.HEADER_HEIGHT
  const RULE_ITEM_HEIGHT = SwitchLogicNodeModel.RULE_ITEM_HEIGHT
  const CONTENT_PADDING = SwitchLogicNodeModel.CONTENT_PADDING

  const anchors: any[] = [
    {
      x: x - fixedWidth / 2,
      y: y,
      id: `${id}_input`,
      type: 'input' as const,
      name: '输入'
    }
  ]

  const switchRules = this.properties.switchRules as SwitchRuleItem[]
  const totalRules = switchRules.length + 1  // 规则数 + 默认

  const outputAnchors: any[] = []
  
  // 计算内容区域起始Y坐标（相对于节点中心）
  const contentStartY = -this.height / 2 + HEADER_HEIGHT + CONTENT_PADDING

  for (let i = 0; i < switchRules.length; i++) {
    const rule = switchRules[i]
    const label = this.getRuleLabel(rule)
    // 锚点Y = 内容起始Y + 规则索引 * 规则高度 + 规则高度/2
    const yPos = y + contentStartY + i * RULE_ITEM_HEIGHT + RULE_ITEM_HEIGHT / 2
    outputAnchors.push({
      x: x + fixedWidth / 2,
      y: yPos,
      id: `${id}_output_${i}`,
      type: 'output' as const,
      name: label
    })
  }

  // 默认锚点
  const defaultYPos = y + contentStartY + switchRules.length * RULE_ITEM_HEIGHT + RULE_ITEM_HEIGHT / 2
  outputAnchors.push({
    x: x + fixedWidth / 2,
    y: defaultYPos,
    id: `${id}_output_default`,
    type: 'output' as const,
    name: '默认'
  })

  return [...anchors, ...outputAnchors]
}
```

### 步骤2：确保节点高度与规则数量同步

当规则数量变化时，节点高度需要相应调整，确保锚点位置正确。

**修改 BaseNodeView 或 SwitchLogicNodeView：**
- 监听规则数量变化
- 动态调整节点高度：`height = BASE_HEIGHT + rules.length * RULE_ITEM_HEIGHT`

### 步骤3：更新测试用例

**文件：** `src/nodes/test/SwitchNode.test.ts`

更新测试用例以匹配新的锚点位置计算逻辑。

### 步骤4：验证连接线更新

当条件规则变化时，LogicFlow 框架会自动重新调用 `getDefaultAnchor()` 获取新的锚点位置，连接线会自动更新。

## 注意事项

1. **锚点位置固定**：锚点X坐标使用固定宽度360，与条件判断节点保持一致
2. **视觉对齐**：锚点Y坐标与条件规则的视觉位置对齐，提升用户体验
3. **动态更新**：当规则数量变化时，需要确保节点高度同步更新，以便锚点位置正确计算
4. **兼容性**：此修改会改变现有开关节点的锚点位置，可能导致已保存的流程图连接线位置有变化
