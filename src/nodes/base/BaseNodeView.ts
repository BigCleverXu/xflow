import { HtmlNode } from '@logicflow/core'
import type { NodeStyleConfigItem } from './BaseNodeModel'
import { getNodeIcon } from '../config/iconConfig'

const MIN_HEIGHT = 100
const MAX_HEIGHT = 500

export abstract class BaseNodeView extends HtmlNode {
  private resizeObserver: ResizeObserver | null = null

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
          hoverShadow: '0 4px 16px rgba(140, 140, 140, 0.25)'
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
    return `<div class="node-icon" style="
      width: 20px;
      height: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: ${style.iconColor};
    ">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        ${this.getIconPath(nodeType)}
      </svg>
    </div>`
  }

  protected getIconPath(nodeType: string): string {
    const iconPaths: Record<string, string> = {
      'start-node': '<polygon points="5 3 19 12 5 21 5 3"></polygon>',
      'end-node': '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>',
      'http-request': '<circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>',
      'condition-logic': '<line x1="6" y1="3" x2="6" y2="15"></line><circle cx="18" cy="6" r="3"></circle><circle cx="6" cy="18" r="3"></circle><path d="M6 15a9 9 0 0 0 9-9"></path>',
      'switch-logic': '<circle cx="12" cy="18" r="3"></circle><circle cx="6" cy="6" r="3"></circle><circle cx="18" cy="6" r="3"></circle><path d="M18 9v2a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9"></path><path d="M12 12v3"></path>',
      'delay-logic': '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>'
    }
    return iconPaths[nodeType] || '<circle cx="12" cy="12" r="4"></circle>'
  }

  protected getStatusBadge(): string {
    if (this.isNodeRunning()) {
      return `<div class="node-status running" style="
        position: absolute;
        top: -4px;
        right: -4px;
        width: 8px;
        height: 8px;
        background: #52c41a;
        border-radius: 50%;
        animation: pulse 1.5s ease-in-out infinite;
      "></div>`
    }
    return ''
  }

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
      const newHeight = entries[0].contentRect.height + 40
      const model = this.props.model as any
      const clampedHeight = Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, newHeight))

      if (model.height !== clampedHeight) {
        model.height = clampedHeight
        if (model.onHeightChange) {
          model.onHeightChange(clampedHeight)
        }
      }
    })

    const nodeCard = el.querySelector('.node-card')
    if (nodeCard) {
      this.resizeObserver.observe(nodeCard)
    }
  }

  onDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect()
      this.resizeObserver = null
    }
  }
}
