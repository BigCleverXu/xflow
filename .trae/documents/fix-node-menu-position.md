# 修复节点菜单位置错位问题

## 问题分析

### 问题现象
当用户右键删除连接线后，再点击节点右上角图标时，节点菜单出现位置错误。

### 根本原因
在 [BaseNodeView.ts](file:///d:/self/test-node-red/src/nodes/base/BaseNodeView.ts) 的 `renderDropdownMenu` 方法中存在以下问题：

1. **菜单元素复用但位置未更新**（第 249-321 行）
   - 第 251 行：`if (!this.menuElement)` 只在菜单元素不存在时才创建
   - 第 317 行：`this.menuElement.style.display = 'block'` 直接显示已存在的菜单
   - **问题**：当菜单已存在时，不会重新计算位置

2. **位置计算时机错误**
   - 位置只在菜单首次创建时计算（第 252-264 行）
   - 之后每次显示菜单都使用旧的位置值
   - 删除连接线后，画布可能发生重绘/重排，导致节点位置变化，但菜单位置未同步更新

### 代码问题定位

```typescript
// 第 249-321 行
private renderDropdownMenu(el: HTMLElement, dropdownMenu: HTMLElement, visible: boolean): void {
  if (visible) {
    if (!this.menuElement) {  // ← 只在首次创建时进入
      const dropdownMenuRect = dropdownMenu.getBoundingClientRect()
      // ... 位置计算 ...
      this.menuElement = document.createElement('div')
      // ... 设置位置 ...
    }
    this.menuElement.style.display = 'block'  // ← 复用旧位置，未重新计算
  } else if (this.menuElement) {
    this.closeMenuWithAnimation()
  }
}
```

## 修复方案

### 方案：每次显示菜单时重新计算位置

修改 `renderDropdownMenu` 方法，在每次显示菜单时都重新获取图标位置并更新菜单位置。

### 具体修改步骤

1. **提取位置计算逻辑为独立方法**
   - 创建 `updateMenuPosition(dropdownMenu: HTMLElement)` 方法
   - 封装位置计算逻辑，返回 `{ left, top }`

2. **修改 `renderDropdownMenu` 方法**
   - 菜单创建时：调用位置计算方法
   - 菜单显示时（已存在）：也调用位置计算方法更新位置

### 修改后的代码结构

```typescript
private updateMenuPosition(dropdownMenu: HTMLElement): { left: number; top: number } {
  const dropdownMenuRect = dropdownMenu.getBoundingClientRect()
  const menuWidth = DROPDOWN_MENU.WIDTH
  const menuHeight = DROPDOWN_MENU.HEIGHT

  let left = dropdownMenuRect.right - menuWidth
  let top = dropdownMenuRect.bottom + 4

  if (left < 8) {
    left = 8
  }
  if (top + menuHeight > window.innerHeight) {
    top = dropdownMenuRect.top - menuHeight - 4
  }

  return { left, top }
}

private renderDropdownMenu(el: HTMLElement, dropdownMenu: HTMLElement, visible: boolean): void {
  if (visible) {
    const { left, top } = this.updateMenuPosition(dropdownMenu)  // 每次都计算位置
    
    if (!this.menuElement) {
      // 创建菜单元素
      this.menuElement = document.createElement('div')
      // ... 设置其他样式 ...
      document.body.appendChild(this.menuElement)
    }
    
    // 更新位置（无论新建还是复用）
    this.menuElement.style.left = `${left}px`
    this.menuElement.style.top = `${top}px`
    this.menuElement.style.display = 'block'
  } else if (this.menuElement) {
    this.closeMenuWithAnimation()
  }
}
```

## 验证步骤

1. 启动应用，创建节点和连接线
2. 右键点击连接线，删除连接线
3. 点击节点右上角菜单图标
4. 验证菜单位置是否正确显示在图标附近
5. 重复多次删除连接线和点击菜单操作，确认位置始终准确

## 影响范围

- **修改文件**: `src/nodes/base/BaseNodeView.ts`
- **影响功能**: 节点下拉菜单的显示位置
- **风险评估**: 低风险，仅修改位置计算逻辑，不影响其他功能
