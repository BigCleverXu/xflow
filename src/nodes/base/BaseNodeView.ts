import { HtmlNode } from '@logicflow/core'
import type { NodeStyleConfigItem } from './BaseHtmlNodeModel'
import { PROTECTED_NODE_TYPES } from '@/config/nodeTypes'
import {
  NODE_SIZE,
  ANIMATION,
  RUNNING_INDICATOR,
  DROPDOWN_MENU,
} from '@/config/ui'
import { h, render } from 'vue'
import {
  Play,
  Square,
  Globe,
  GitBranch,
  Share2,
  Clock,
  Circle,
  MoreVertical,
  FileJson,
  FileCode,
} from 'lucide-vue-next'
import type { Component } from 'vue'

export abstract class BaseNodeView extends HtmlNode {
  private resizeObserver: ResizeObserver | null = null
  private resizeTimeout: ReturnType<typeof setTimeout> | null = null
  private menuElement: HTMLElement | null = null
  private menuVisible: boolean = false
  private menuEnterHandler: ((e: Event) => void) | null = null
  private menuLeaveHandler: ((e: Event) => void) | null = null
  private menuItemEnterHandler: ((e: Event) => void) | null = null
  private menuElementLeaveHandler: ((e: Event) => void) | null = null
  private hideMenuTimeout: ReturnType<typeof setTimeout> | null = null
  private isMouseOverMenu: boolean = false
  private static readonly HEIGHT_DIFF_THRESHOLD = 5

  private renderIconToString(
    icon: Component,
    props: Record<string, any> = {},
  ): string {
    const container = document.createElement('div')
    const vnode = h(icon, props)
    render(vnode, container)
    return container.innerHTML
  }

  private getNodeIconComponent(nodeType: string): Component {
    const iconMap: Record<string, Component> = {
      'start-node': Play,
      'end-node': Square,
      'http-node': Globe,
      'condition-node': GitBranch,
      'switch-node': Share2,
      'delay-node': Clock,
      'serialize-node': FileJson,
      'deserialize-node': FileCode,
    }
    return iconMap[nodeType] || Circle
  }

  getText() {
    return null
  }

  protected getNodeStyle(): NodeStyleConfigItem {
    const model = this.props.model as any
    return model.getStyleConfig
      ? model.getStyleConfig()
      : {
          fill: '#fafafa',
          stroke: '#8c8c8c',
          iconColor: '#8c8c8c',
          headerBg: '#f0f0f0',
          shadow: '0 2px 8px rgba(140, 140, 140, 0.15)',
          hoverShadow: '0 4px 16px rgba(140, 140, 140, 0.25)',
        }
  }

  protected getNodeText(): string {
    const model = this.props.model as any
    if (model.text && typeof model.text === 'object' && 'value' in model.text) {
      return model.text.value || model.getDefaultText()
    }
    return model.text || model.getDefaultText()
  }

  protected getNodeType(): string {
    const model = this.props.model as any
    return model.type || 'custom'
  }

  protected isProtectedNode(): boolean {
    const nodeType = this.getNodeType()
    return PROTECTED_NODE_TYPES.includes(nodeType)
  }

  protected getNodeProperties(): Record<string, any> {
    const model = this.props.model as any
    return model.properties || {}
  }

  protected isNodeSelected(): boolean {
    const model = this.props.model as any
    return model.isSelected || false
  }

  protected isNodeRunning(): boolean {
    const model = this.props.model as any
    return model.properties?.isRunning || false
  }

  protected abstract getContentHtml(): string

  protected getIconHtml(): string {
    const nodeType = this.getNodeType()
    const style = this.getNodeStyle()
    const iconComponent = this.getNodeIconComponent(nodeType)
    const iconSvg = this.renderIconToString(iconComponent, {
      size: 16,
      color: style.iconColor,
      strokeWidth: 2,
    })
    return `<div class="node-icon" style="
      width: 20px;
      height: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: ${style.iconColor};
    ">
      ${iconSvg}
    </div>`
  }

  protected getStatusBadge(): string {
    if (this.isNodeRunning()) {
      return `<div class="node-status running" style="
        position: absolute;
        top: -4px;
        right: -4px;
        width: ${RUNNING_INDICATOR.SIZE}px;
        height: ${RUNNING_INDICATOR.SIZE}px;
        background: ${RUNNING_INDICATOR.COLOR};
        border-radius: 50%;
        animation: pulse ${ANIMATION.PULSE_DURATION / 1000}s ease-in-out infinite;
      "></div>`
    }
    return ''
  }

  protected getDropdownMenuIcon(): string {
    const iconSvg = this.renderIconToString(MoreVertical, {
      size: 16,
      color: '#94a3b8',
    })
    return `<div class="node-dropdown-menu" style="
      position: absolute;
      top: 4px;
      right: 4px;
      width: 28px;
      height: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      border-radius: 6px;
      color: #94a3b8;
      transition: all 0.15s ease;
    " onmouseover="this.style.backgroundColor='#f1f5f9'; this.style.color='#64748b'" onmouseout="this.style.backgroundColor='transparent'; this.style.color='#94a3b8'">
      ${iconSvg}
    </div>`
  }

  setHtml(rootEl: SVGForeignObjectElement) {
    if (this.menuElement) {
      if (this.menuItemEnterHandler) {
        this.menuElement.removeEventListener(
          'mouseenter',
          this.menuItemEnterHandler,
        )
      }
      if (this.menuElementLeaveHandler) {
        this.menuElement.removeEventListener(
          'mouseleave',
          this.menuElementLeaveHandler,
        )
      }
      this.menuElement.remove()
      this.menuElement = null
    }

    const style = this.getNodeStyle()
    const text = this.getNodeText()
    const isSelected = this.isNodeSelected()
    const isRunning = this.isNodeRunning()
    const isProtected = this.isProtectedNode()

    const el = document.createElement('div')
    el.className = 'custom-node-wrapper'
    el.style.cssText = `
      width: 100%;
      position: relative;
    `

    const model = this.props.model as any
    const hasCompletedFirstRender = model._hasCompletedFirstRender === true
    const transitionStyle = hasCompletedFirstRender ? 'none' : 'all 0.2s ease'

    const cardHtml = `
      <div class="node-card ${isSelected ? 'selected' : ''} ${isRunning ? 'running' : ''}" style="
        width: 100%;
        min-height: ${NODE_SIZE.MIN_HEIGHT}px;
        background: ${style.fill};
        border: 2px solid ${isSelected ? '#1890ff' : style.stroke};
        border-radius: 8px;
        box-shadow: ${isSelected ? '0 0 0 2px rgba(24, 144, 255, 0.2)' : style.shadow};
        overflow: hidden;
        transition: ${transitionStyle};
        display: flex;
        flex-direction: column;
        position: relative;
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
        ${!isProtected ? this.getDropdownMenuIcon() : ''}
        <div class="node-content" style="
          padding: 8px 12px 12px;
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

    if (!isProtected) {
      this.initDropdownMenu(el)
    }

    if (this.resizeObserver) {
      this.resizeObserver.disconnect()
    }

    const hasSavedHeight =
      model._savedHeight !== null && model._savedHeight !== undefined

    this.resizeObserver = new ResizeObserver((entries) => {
      if (this.resizeTimeout) {
        clearTimeout(this.resizeTimeout)
      }

      this.resizeTimeout = setTimeout(() => {
        const newHeight = entries[0].contentRect.height + 48
        const clampedHeight = Math.max(
          NODE_SIZE.MIN_HEIGHT,
          Math.min(NODE_SIZE.MAX_HEIGHT, newHeight),
        )
        const heightDiff = Math.abs(model.height - clampedHeight)

        if (!model._hasCompletedFirstRender) {
          if (
            hasSavedHeight &&
            heightDiff < BaseNodeView.HEIGHT_DIFF_THRESHOLD
          ) {
            return
          }
          if (model.setHasCompletedFirstRender) {
            model.setHasCompletedFirstRender(true)
          } else {
            model._hasCompletedFirstRender = true
          }
        }

        if (heightDiff > 2 && model.height !== clampedHeight) {
          if (model.onHeightChange) {
            model.onHeightChange(clampedHeight)
          } else {
            model.height = clampedHeight
          }
          if (model.setSavedHeight) {
            model.setSavedHeight(clampedHeight)
          }
        }
      }, 50)
    })

    const nodeCard = el.querySelector('.node-card')
    if (nodeCard) {
      requestAnimationFrame(() => {
        if (this.resizeObserver && nodeCard) {
          this.resizeObserver.observe(nodeCard)
        }
      })
    }
  }

  private initDropdownMenu(el: HTMLElement): void {
    const dropdownMenu = el.querySelector('.node-dropdown-menu') as HTMLElement
    if (!dropdownMenu) return

    if (this.menuEnterHandler) {
      dropdownMenu.removeEventListener('mouseenter', this.menuEnterHandler)
    }
    if (this.menuLeaveHandler) {
      dropdownMenu.removeEventListener('mouseleave', this.menuLeaveHandler)
    }

    this.menuEnterHandler = () => {
      if (this.hideMenuTimeout) {
        clearTimeout(this.hideMenuTimeout)
        this.hideMenuTimeout = null
      }
      this.menuVisible = true
      this.renderDropdownMenu(el, dropdownMenu, this.menuVisible)
    }

    this.menuLeaveHandler = () => {
      this.scheduleHideMenu(el, dropdownMenu)
    }

    dropdownMenu.addEventListener('mouseenter', this.menuEnterHandler)
    dropdownMenu.addEventListener('mouseleave', this.menuLeaveHandler)
  }

  private scheduleHideMenu(el: HTMLElement, dropdownMenu: HTMLElement): void {
    if (this.hideMenuTimeout) {
      clearTimeout(this.hideMenuTimeout)
    }

    this.isMouseOverMenu = false

    this.hideMenuTimeout = setTimeout(() => {
      if (!this.isMouseOverMenu) {
        this.menuVisible = false
        this.renderDropdownMenu(el, dropdownMenu, false)
      }
      this.hideMenuTimeout = null
    }, 300)
  }

  private updateMenuPosition(dropdownMenu: HTMLElement): {
    left: number
    top: number
  } {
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

  private renderDropdownMenu(
    el: HTMLElement,
    dropdownMenu: HTMLElement,
    visible: boolean,
  ): void {
    if (visible) {
      const { left, top } = this.updateMenuPosition(dropdownMenu)

      if (!this.menuElement) {
        this.menuElement = document.createElement('div')
        this.menuElement.className = 'node-menu'
        this.menuElement.style.cssText = `
          position: fixed;
          left: ${left}px;
          top: ${top}px;
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
          z-index: 9999;
          min-width: ${DROPDOWN_MENU.WIDTH}px;
          overflow: hidden;
          animation: menuSlideIn ${ANIMATION.MENU_ENTER_DURATION}ms ${ANIMATION.MENU_EASING_ENTER};
          transform-origin: top right;
        `

        this.menuItemEnterHandler = () => {
          this.isMouseOverMenu = true
          if (this.hideMenuTimeout) {
            clearTimeout(this.hideMenuTimeout)
            this.hideMenuTimeout = null
          }
        }

        const createMenuItem = (
          text: string,
          isDelete: boolean = false,
          staggerIndex: number = 0,
        ) => {
          const item = document.createElement('div')
          item.className = 'node-menu-item'
          item.style.cssText = `
            padding: 10px 16px;
            font-size: 14px;
            color: ${isDelete ? '#ef4444' : '#334155'};
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: background 0.15s ease;
            opacity: 0;
            animation: fadeIn 0.2s ease-out ${staggerIndex * ANIMATION.STAGGER_DELAY}ms forwards;
          `
          item.textContent = text
          item.addEventListener('mouseenter', () => {
            item.style.background = '#f1f5f9'
          })
          item.addEventListener('mouseleave', () => {
            item.style.background = 'transparent'
          })
          return item
        }

        const deleteItem = createMenuItem('删除', true, 0)
        deleteItem.addEventListener('click', (e: Event) => {
          e.stopPropagation()
          this.deleteNode()
        })

        this.menuElement.appendChild(deleteItem)
        this.menuElement.addEventListener(
          'mouseenter',
          this.menuItemEnterHandler,
        )
        this.menuElementLeaveHandler = () => {
          this.scheduleHideMenu(el, dropdownMenu)
        }
        this.menuElement.addEventListener(
          'mouseleave',
          this.menuElementLeaveHandler,
        )
        document.body.appendChild(this.menuElement)
      } else {
        this.menuElement.style.left = `${left}px`
        this.menuElement.style.top = `${top}px`
      }
      this.menuElement.style.display = 'block'
    } else if (this.menuElement) {
      this.closeMenuWithAnimation()
    }
  }

  private closeMenuWithAnimation(): void {
    if (!this.menuElement) return

    this.menuElement.style.animation = `menuSlideOut ${ANIMATION.MENU_EXIT_DURATION}ms ${ANIMATION.MENU_EASING_EXIT}`

    setTimeout(() => {
      if (this.menuElement) {
        if (this.menuItemEnterHandler) {
          this.menuElement.removeEventListener(
            'mouseenter',
            this.menuItemEnterHandler,
          )
        }
        if (this.menuElementLeaveHandler) {
          this.menuElement.removeEventListener(
            'mouseleave',
            this.menuElementLeaveHandler,
          )
        }
        this.menuElement.remove()
        this.menuElement = null
      }
    }, ANIMATION.MENU_EXIT_DURATION)
  }

  private deleteNode(): void {
    if (this.menuElement) {
      this.menuElement.remove()
      this.menuElement = null
    }
    const model = this.props.model as any
    if (model.graphModel) {
      model.graphModel.deleteNode(model.id)
    }
  }

  onDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect()
      this.resizeObserver = null
    }
    if (this.resizeTimeout) {
      clearTimeout(this.resizeTimeout)
      this.resizeTimeout = null
    }
    if (this.menuElement) {
      if (this.menuItemEnterHandler) {
        this.menuElement.removeEventListener(
          'mouseenter',
          this.menuItemEnterHandler,
        )
      }
      if (this.menuElementLeaveHandler) {
        this.menuElement.removeEventListener(
          'mouseleave',
          this.menuElementLeaveHandler,
        )
      }
      this.menuElement.remove()
      this.menuElement = null
    }
    if (this.hideMenuTimeout) {
      clearTimeout(this.hideMenuTimeout)
      this.hideMenuTimeout = null
    }
    this.menuEnterHandler = null
    this.menuLeaveHandler = null
    this.menuItemEnterHandler = null
    this.menuElementLeaveHandler = null
  }
}
