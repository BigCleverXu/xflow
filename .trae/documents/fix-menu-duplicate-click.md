# 修复节点右上角图标点击事件重复触发问题

## 问题分析

### 问题现象
点击节点右上角图标时，菜单会重复弹出多次。

### 根本原因

在 [BaseNodeView.ts](file:///d:/self/test-node-red/src/nodes/base/BaseNodeView.ts) 中存在以下问题：

1. **`setHtml` 方法被多次调用**
   - LogicFlow 的 HtmlNode 在节点状态变化时会多次调用 `setHtml` 方法
   - 触发时机包括：节点选中、属性变化、数据更新等

2. **事件监听器重复绑定**（第 222-247 行）
   ```typescript
   private initDropdownMenu(el: HTMLElement): void {
     const dropdownMenu = el.querySelector('.node-dropdown-menu') as HTMLElement
     // ...
     dropdownMenu.addEventListener('click', toggleMenu)  // 每次调用都添加新监听器
     document.addEventListener('click', closeMenu)       // 每次调用都添加新监听器
   }
   ```
   - 每次 `setHtml` 调用都会执行 `initDropdownMenu`
   - 新的事件监听器被添加，但旧的未被移除
   - 导致同一元素上有多个相同的监听器

3. **闭包状态混乱**
   - 每次 `initDropdownMenu` 调用都创建新的 `menuVisible` 局部变量
   - 每个闭包函数引用不同的 `menuVisible`，状态不同步

### 问题定位

| 行号 | 问题代码 | 问题描述 |
|------|----------|----------|
| 196 | `this.initDropdownMenu(el)` | 每次渲染都调用 |
| 234 | `dropdownMenu.addEventListener('click', toggleMenu)` | 重复添加监听器 |
| 246 | `document.addEventListener('click', closeMenu)` | 重复添加监听器 |
| 226 | `let menuVisible = false` | 局部变量，每次调用重新创建 |

## 修复方案

### 方案：将菜单状态提升为类成员变量 + 移除旧监听器

1. **将 `menuVisible` 提升为类成员变量**
   - 确保状态在多次 `setHtml` 调用间保持一致

2. **存储监听器引用并在重新绑定时移除**
   - 存储事件处理函数的引用
   - 在添加新监听器前移除旧的

3. **添加防抖保护**
   - 使用时间戳防止快速重复点击

### 具体修改步骤

#### 步骤 1：添加类成员变量

```typescript
export abstract class BaseNodeView extends HtmlNode {
  private resizeObserver: ResizeObserver | null = null
  private menuElement: HTMLElement | null = null
  private menuVisible: boolean = false                    // 新增：菜单可见状态
  private menuClickHandler: ((e: Event) => void) | null = null   // 新增：点击处理函数引用
  private documentClickHandler: ((e: Event) => void) | null = null // 新增：文档点击处理函数引用
  private lastMenuClickTime: number = 0                   // 新增：防抖时间戳
```

#### 步骤 2：修改 `initDropdownMenu` 方法

```typescript
private initDropdownMenu(el: HTMLElement): void {
  const dropdownMenu = el.querySelector('.node-dropdown-menu') as HTMLElement
  if (!dropdownMenu) return

  // 移除旧的监听器
  if (this.menuClickHandler) {
    dropdownMenu.removeEventListener('click', this.menuClickHandler)
  }
  if (this.documentClickHandler) {
    document.removeEventListener('click', this.documentClickHandler)
  }

  // 创建新的处理函数
  this.menuClickHandler = (e: Event) => {
    e.stopPropagation()
    
    // 防抖：300ms 内不响应重复点击
    const now = Date.now()
    if (now - this.lastMenuClickTime < 300) return
    this.lastMenuClickTime = now
    
    this.menuVisible = !this.menuVisible
    this.renderDropdownMenu(el, dropdownMenu, this.menuVisible)
  }

  this.documentClickHandler = (e: Event) => {
    if (this.menuVisible && this.menuElement) {
      const target = e.target as HTMLElement
      if (!this.menuElement.contains(target) && !dropdownMenu.contains(target)) {
        this.menuVisible = false
        this.renderDropdownMenu(el, dropdownMenu, false)
      }
    }
  }

  // 添加新的监听器
  dropdownMenu.addEventListener('click', this.menuClickHandler)
  document.addEventListener('click', this.documentClickHandler)
}
```

#### 步骤 3：更新 `onDestroy` 方法

```typescript
onDestroy() {
  if (this.resizeObserver) {
    this.resizeObserver.disconnect()
    this.resizeObserver = null
  }
  if (this.menuElement) {
    this.menuElement.remove()
    this.menuElement = null
  }
  // 清理事件监听器引用
  this.menuClickHandler = null
  this.documentClickHandler = null
}
```

## 修改文件清单

| 文件 | 修改内容 |
|------|----------|
| `src/nodes/base/BaseNodeView.ts` | 添加成员变量、修改事件绑定逻辑、添加防抖 |

## 验证步骤

1. **功能验证**
   - 点击节点右上角图标，菜单应只弹出一次
   - 再次点击，菜单应正常关闭
   - 点击菜单外部区域，菜单应正常关闭

2. **状态变化验证**
   - 选中/取消选中节点后，菜单功能正常
   - 修改节点属性后，菜单功能正常

3. **跨浏览器测试**
   - Chrome 最新版
   - Firefox 最新版
   - Safari 最新版

4. **性能验证**
   - 多次操作后无内存泄漏
   - 事件监听器数量正常

## 影响范围

- **修改文件**: `src/nodes/base/BaseNodeView.ts`
- **影响功能**: 节点下拉菜单的显示/隐藏
- **风险评估**: 低风险，仅修改事件绑定逻辑，不影响其他功能
