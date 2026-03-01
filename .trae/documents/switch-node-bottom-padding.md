# 开关节点底部内边距优化方案

## 问题分析

### 当前实现

开关节点 (`SwitchLogicNodeView`) 的内容区域在显示条件规则时，底部没有足够的内边距：

```typescript
// SwitchLogicNodeView.getContentHtml()
return `<div style="display: flex; flex-direction: column; gap: 2px;">
  ${ruleItems}
</div>`
```

内容区域的 padding 是 `8px 12px`（定义在 `BaseNodeView.setHtml` 中），当有条件规则时，最后一个规则项距离节点底部边缘太近，视觉上显得拥挤。

### 问题原因

1. 规则列表容器没有底部内边距
2. 默认的 `padding: 8px 12px` 对于包含多个规则项的节点来说不够

## 解决方案

在 `SwitchLogicNodeView.getContentHtml()` 方法中，当有条件规则时，给规则列表容器添加底部内边距（`padding-bottom`）。

**修改后的样式：**

```typescript
return `<div style="display: flex; flex-direction: column; gap: 2px; padding-bottom: 8px;">
  ${ruleItems}
</div>`
```

## 实施步骤

### 步骤1：修改 SwitchLogicNodeView.getContentHtml() 方法

**文件：** `src/nodes/logic/views.ts`

**修改内容：**
- 在规则列表容器的样式中添加 `padding-bottom: 8px;`
- 仅当有规则时才添加此样式（空状态保持不变）

## 预期效果

- 有条件规则时，最后一个规则项与节点底部边缘有足够的间距
- 视觉上更加舒适，不再显得拥挤
- 空状态（"点击配置分支规则"）保持原有样式
