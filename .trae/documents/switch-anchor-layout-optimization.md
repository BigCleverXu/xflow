# 开关节点锚点布局优化方案

## 问题分析

### 当前布局结构

```
┌─────────────────────────────────┐
│  [图标] 开关              ← header (padding: 8px 12px, 高度约 36px)
├─────────────────────────────────┤
│  padding: 8px 12px         ← node-content padding
│  ┌─────────────────────┐
│  │ 条件1 == 10         │  ← 规则项 (padding: 2px 6px, font-size: 10px)
│  └─────────────────────┘
│         gap: 2px
│  ┌─────────────────────┐
│  │ 条件2 > 20          │  ← 规则项
│  └─────────────────────┘
│         gap: 2px
│  ┌─────────────────────┐
│  │ 默认                │  ← 默认项 (需要对应空白区域)
│  └─────────────────────┘
│  padding-bottom: 8px        ← 额外底部边距
└─────────────────────────────────┘
```

### 问题原因

1. **锚点与条件未正确对齐**：
   - 当前 `RULE_ITEM_HEIGHT = 20`，但实际规则项高度需要精确测量
   - 规则项 `span` 有 `padding: 2px 6px`，`font-size: 10px`，`line-height` 默认约 1.2
   - 实际高度 ≈ 2px + 10px * 1.2 + 2px = 16px，加上外层 div 的高度
   - 规则项之间有 `gap: 2px`，但锚点计算没有考虑

2. **锚点元素间距过挤**：
   - 当前锚点间距基于 `RULE_ITEM_HEIGHT = 20`
   - 实际每个规则项占用空间 = 规则项高度 + gap = 约 22px

3. **默认节点对应空白区域问题**：
   - 视图层添加了 `padding-bottom: 8px`
   - 但 Model 中计算默认锚点位置时没有考虑这个额外边距
   - 导致默认锚点位置与视觉上的"空白区域"不对齐

## 解决方案

### 重新定义布局常量

基于实际 DOM 结构精确计算：

```typescript
// 节点头部高度：padding 8px*2 + icon 20px ≈ 36px
private static readonly HEADER_HEIGHT = 36

// 规则项高度：padding 2px*2 + font-size 10px * line-height 1.4 ≈ 18px
// 加上外层 div 的 display: flex, align-items: center，实际高度约 20px
private static readonly RULE_ITEM_HEIGHT = 20

// 规则项之间的间距
private static readonly RULE_ITEM_GAP = 2

// 内容区域内边距
private static readonly CONTENT_PADDING_TOP = 8
private static readonly CONTENT_PADDING_BOTTOM = 8

// 底部额外边距（用于默认锚点对应空白区域）
private static readonly BOTTOM_MARGIN_FOR_DEFAULT = 12
```

### 修改锚点位置计算

**修改后的计算公式：**

```typescript
// 内容区域起始Y坐标（相对于节点中心）
const contentStartY = -this.height / 2 + HEADER_HEIGHT + CONTENT_PADDING_TOP

// 规则锚点Y坐标
// 每个规则项占用空间 = RULE_ITEM_HEIGHT + RULE_ITEM_GAP
// 锚点位于规则项中心
const ruleYPos = y + contentStartY + i * (RULE_ITEM_HEIGHT + RULE_ITEM_GAP) + RULE_ITEM_HEIGHT / 2

// 默认锚点Y坐标
// 在最后一个规则项之后，留出额外空间
const defaultYPos = y + contentStartY 
  + switchRules.length * (RULE_ITEM_HEIGHT + RULE_ITEM_GAP) 
  + RULE_ITEM_HEIGHT / 2 
  + BOTTOM_MARGIN_FOR_DEFAULT
```

### 修改视图层

确保视图层的布局与锚点计算一致：

```typescript
// 规则项容器
return `<div style="display: flex; flex-direction: column; gap: 2px; padding-bottom: ${BOTTOM_MARGIN_FOR_DEFAULT}px;">
  ${ruleItems}
</div>`
```

## 实施步骤

### 步骤1：更新 SwitchLogicNodeModel 常量和锚点计算

**文件：** `src/nodes/logic/index.ts`

**修改内容：**
1. 更新布局常量定义
2. 修改 `getDefaultAnchor()` 方法中的锚点位置计算

### 步骤2：更新 SwitchLogicNodeView 底部边距

**文件：** `src/nodes/logic/views.ts`

**修改内容：**
- 更新 `padding-bottom` 值与 Model 中的 `BOTTOM_MARGIN_FOR_DEFAULT` 保持一致

### 步骤3：更新测试用例

**文件：** `src/nodes/test/SwitchNode.test.ts`

**修改内容：**
- 更新测试用例中的常量值和期望值

## 预期效果

1. **锚点与条件精确对齐**：每个锚点位于对应规则项的垂直中心
2. **合理的锚点间距**：锚点间距与规则项间距一致
3. **默认锚点正确对应空白区域**：默认锚点位于最后一个规则项下方的空白区域，有足够的视觉间距
