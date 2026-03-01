# 修复节点高度动态适配计划

## 问题分析

当前实现存在以下问题导致节点无法被内容撑开：

1. **容器高度固定**：`el.style.cssText` 设置了 `height: 100%`，容器高度由 LogicFlow 的 `model.height` 决定，而不是由内容决定

2. **ResizeObserver 监听目标错误**：`.node-content` 设置了 `flex: 1`，其高度由父容器决定，ResizeObserver 无法检测到内容撑开的高度变化

3. **SVGForeignObjectElement 的限制**：LogicFlow 的 HtmlNode 使用 `SVGForeignObjectElement`，其高度由 `model.height` 控制

## 解决方案

需要改变策略：让内容容器的高度由内容决定，而不是由父容器限制。

### 实现步骤

1. **修改容器样式**：
   - 移除外层容器的 `height: 100%` 限制
   - 让 `.node-card` 的高度由内容决定（`height: auto` 或 `min-height`）
   - 设置 `.node-content` 为正常文档流，不使用 `flex: 1`

2. **监听正确的元素**：
   - 监听 `.node-card` 或整个容器的高度变化
   - 这样当内容增加时，容器高度会自然增长

3. **更新 model.height**：
   - 当 ResizeObserver 检测到高度变化时
   - 更新 `model.height` 以同步 LogicFlow 的节点尺寸

## 修改文件

- `src/nodes/base/BaseNodeView.ts`

## 具体代码修改

```typescript
setHtml(rootEl: SVGForeignObjectElement) {
  const style = this.getNodeStyle()
  const text = this.getNodeText()
  const isSelected = this.isNodeSelected()
  const isRunning = this.isNodeRunning()

  const el = document.createElement('div')
  el.className = 'custom-node-wrapper'
  el.style.cssText = `
    width: 100%;
    position: relative;
  `

  const cardHtml = `
    <div class="node-card ${isSelected ? 'selected' : ''} ${isRunning ? 'running' : ''}" style="
      width: 100%;
      min-height: ${MIN_HEIGHT}px;
      background: ${style.fill};
      border: 2px solid ${isSelected ? '#1890ff' : style.stroke};
      border-radius: 8px;
      box-shadow: ${isSelected ? '0 0 0 2px rgba(24, 144, 255, 0.2)' : style.shadow};
      overflow: hidden;
      transition: all 0.2s ease;
      display: flex;
      flex-direction: column;
    ">
      <div class="node-header" style="
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 12px;
        background: ${style.headerBg};
        border-bottom: 1px solid ${style.stroke}20;
        flex-shrink: 0;
      ">
        ${this.getIconHtml()}
        <span class="node-title" style="
          font-size: 14px;
          font-weight: 500;
          color: #262626;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        ">${text}</span>
        ${this.getStatusBadge()}
      </div>
      <div class="node-content" style="
        padding: 8px 12px;
        font-size: 12px;
        color: #595959;
        overflow: visible;
      ">
        ${this.getContentHtml()}
      </div>
    </div>
  `

  el.innerHTML = cardHtml
  rootEl.innerHTML = ''
  rootEl.appendChild(el)

  if (this.resizeObserver) {
    this.resizeObserver.disconnect()
  }

  this.resizeObserver = new ResizeObserver(entries => {
    const newHeight = entries[0].contentRect.height
    const model = this.props.model as any
    const clampedHeight = Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, newHeight))

    if (model.height !== clampedHeight) {
      model.height = clampedHeight
    }
  })

  const nodeCard = el.querySelector('.node-card')
  if (nodeCard) {
    this.resizeObserver.observe(nodeCard)
  }
}
```

## 关键改动说明

| 改动点 | 原实现 | 新实现 | 原因 |
|--------|--------|--------|------|
| 外层容器高度 | `height: 100%` | 移除 | 让容器由内容撑开 |
| node-card 高度 | `height: 100%` | `min-height: ${MIN_HEIGHT}px` | 允许内容撑开 |
| node-content | `flex: 1; overflow: auto` | `overflow: visible` | 让内容自然撑开容器 |
| node-header | 无 | `flex-shrink: 0` | 防止 header 被压缩 |
| ResizeObserver 监听目标 | `.node-content` | `.node-card` | 监听整体高度变化 |
