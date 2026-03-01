# 条件判断节点锚点位置固定方案

## 问题分析

### 当前实现
条件判断节点 (`ConditionLogicNodeModel`) 的锚点位置在 `getDefaultAnchor()` 方法中动态计算：

```typescript
getDefaultAnchor() {
  const { x, y, width, height, id } = this

  return [
    {
      x: x - width / 2,      // 输入锚点X：基于宽度动态计算
      y: y,                  // 输入锚点Y：节点中心
      ...
    },
    {
      x: x + width / 2,      // true输出锚点X：基于宽度动态计算
      y: y - height / 4,     // true输出锚点Y：基于高度动态计算
      ...
    },
    {
      x: x + width / 2,      // false输出锚点X：基于宽度动态计算
      y: y + height / 4,     // false输出锚点Y：基于高度动态计算
      ...
    }
  ]
}
```

### 问题原因
1. 锚点X坐标使用 `x ± width/2` 计算，当节点宽度变化时，锚点X位置会改变
2. 锚点Y坐标使用 `y ± height/4` 计算，当节点高度变化时，锚点Y位置会改变
3. 当节点内容变化导致尺寸改变时，锚点位置随之移动，造成已连接的线与锚点产生错位

### 影响范围
- 文件：[src/nodes/logic/index.ts](file:///Users/jackxu/Desktop/code/vue/workflow/src/nodes/logic/index.ts)
- 类：`ConditionLogicNodeModel`
- 方法：`getDefaultAnchor()`

## 解决方案

### 方案：使用固定偏移量代替动态计算

将锚点位置改为使用固定偏移量，不依赖节点的 `width` 和 `height` 属性。

**修改后的锚点位置计算：**

| 锚点 | 原计算方式 | 新计算方式 |
|------|-----------|-----------|
| 输入锚点 | `(x - width/2, y)` | `(x - 固定宽度/2, y)` |
| true输出锚点 | `(x + width/2, y - height/4)` | `(x + 固定宽度/2, y - 固定偏移)` |
| false输出锚点 | `(x + width/2, y + height/4)` | `(x + 固定宽度/2, y + 固定偏移)` |

**固定值定义：**
- `DEFAULT_WIDTH = 360` (节点默认宽度，已在 `BaseHtmlNodeModel.getDefaultWidth()` 定义)
- `ANCHOR_Y_OFFSET = 28` (锚点Y轴固定偏移量，约等于 `height/4` 的典型值)

## 实施步骤

### 步骤1：修改 ConditionLogicNodeModel.getDefaultAnchor() 方法

**文件：** `src/nodes/logic/index.ts`

**修改内容：**
```typescript
getDefaultAnchor() {
  const { x, y, id } = this
  const fixedWidth = this.getDefaultWidth()  // 使用固定宽度 360
  const anchorYOffset = 28  // 固定Y偏移量

  return [
    {
      x: x - fixedWidth / 2,
      y: y,
      id: `${id}_input`,
      type: 'input' as const,
      name: '输入'
    },
    {
      x: x + fixedWidth / 2,
      y: y - anchorYOffset,
      id: `${id}_output_true`,
      type: 'output' as const,
      name: 'true'
    },
    {
      x: x + fixedWidth / 2,
      y: y + anchorYOffset,
      id: `${id}_output_false`,
      type: 'output' as const,
      name: 'false'
    }
  ]
}
```

### 步骤2：验证修改

1. 运行现有测试确保不破坏其他功能
2. 手动测试条件判断节点的锚点行为：
   - 添加条件判断节点
   - 连接锚点到其他节点
   - 修改节点内容使宽度/高度变化
   - 验证锚点位置保持固定，连接线不错位

## 注意事项

1. **兼容性考虑：** 此修改会改变现有条件判断节点的锚点位置，可能导致已保存的流程图连接线位置有轻微变化
2. **视觉一致性：** 固定偏移量 `28` 是基于默认高度 `114` 计算的 (`114/4 ≈ 28.5`)，确保视觉效果与原来接近
3. **其他节点：** 开关节点 (`SwitchLogicNodeModel`) 使用类似的动态计算方式，如果需要也可以一并修改
