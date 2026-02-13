import { RectNodeModel, DiamondNodeModel } from '@logicflow/core'
import type { Point } from '@logicflow/core'

/**
 * 锚点类型定义
 */
export type AnchorType = 'input' | 'output'

/**
 * 扩展的锚点配置
 */
export interface ExtendedAnchorConfig {
  x: number
  y: number
  id: string
  type?: AnchorType
  [key: string]: unknown
}

/**
 * 基础节点模型类
 * 提供通用核心功能和属性，使其他节点类型能够通过继承机制实现功能复用
 * 默认提供左右两个连接点，符合 Node-RED 风格
 */
export class BaseNodeModel extends RectNodeModel {
  /**
   * 获取默认锚点配置
   * 默认只在左右两侧显示连接点，符合 Node-RED 风格
   * @returns 锚点配置数组
   */
  getDefaultAnchor(): ExtendedAnchorConfig[] {
    const { x, y, width, id } = this
    return [
      {
        x: x - width / 2,
        y: y,
        id: `${id}_input`,
        type: 'input'
      },
      {
        x: x + width / 2,
        y: y,
        id: `${id}_output`,
        type: 'output'
      }
    ]
  }

  /**
   * 获取锚点样式
   * @param anchorInfo 锚点信息
   * @returns 锚点样式
   */
  getAnchorStyle(anchorInfo?: Point): Record<string, any> {
    return {
      r: 6,
      fill: '#fff',
      stroke: '#1890ff',
      strokeWidth: 2,
      hover: {
        r: 8,
        fill: '#1890ff',
        fillOpacity: 0.5
      }
    }
  }

  /**
   * 获取锚点连接线样式
   * @param anchorInfo 锚点信息
   * @returns 连接线样式
   */
  getAnchorLineStyle(anchorInfo?: Point): Record<string, any> {
    return {
      stroke: '#1890ff',
      strokeWidth: 2,
      strokeDasharray: '3,3'
    }
  }

  /**
   * 节点创建时的生命周期钩子
   */
  onCreate() {
    this.emit('node:create', this)
  }

  /**
   * 节点更新时的生命周期钩子
   */
  onUpdate() {
    // 子类可以重写此方法以实现节点更新时的自定义逻辑
    this.emit('node:update', this)
  }

  /**
   * 节点删除时的生命周期钩子
   */
  onDelete() {
    // 子类可以重写此方法以实现节点删除时的自定义逻辑
    this.emit('node:delete', this)
  }

  /**
   * 统一初始化方法
   * @param data 节点数据
   */
  initNodeData(data: any) {
    // 先设置默认文本，以便父类的 formatText 可以正确处理
    if (!data.text) {
      data.text = this.getDefaultText()
    }

    super.initNodeData(data)

    this.width = data.width || this.getDefaultWidth()
    this.height = data.height || this.getDefaultHeight()
    this.radius = data.radius || this.getDefaultRadius()

    // 初始化节点属性
    this.properties = {
      data: data.properties?.data || '',
      ...this.getDefaultProperties(),
      ...data.properties
    }

    // 触发创建事件
    this.onCreate()
  }

  /**
   * 获取默认节点文本
   * @returns 默认文本
   */
  protected getDefaultText(): string {
    return '节点'
  }

  /**
   * 获取默认节点宽度
   * @returns 默认宽度
   */
  protected getDefaultWidth(): number {
    return 140
  }

  /**
   * 获取默认节点高度
   * @returns 默认高度
   */
  protected getDefaultHeight(): number {
    return 80
  }

  /**
   * 获取默认节点圆角
   * @returns 默认圆角
   */
  protected getDefaultRadius(): number {
    return 8
  }

  /**
   * 获取默认节点属性
   * @returns 默认属性
   */
  protected getDefaultProperties(): Record<string, any> {
    return {}
  }

  /**
   * 设置节点属性
   * @param key 属性键
   * @param value 属性值
   */
  setProperty(key: string, value: any): void {
    try {
      this.properties = {
        ...this.properties,
        [key]: value
      }
      this.onUpdate()
    } catch (error) {
      this.handleError('setProperty', error)
    }
  }

  /**
   * 获取节点属性
   * @param key 属性键
   * @returns 属性值
   */
  getProperty(key: string): any {
    try {
      return this.properties[key]
    } catch (error) {
      this.handleError('getProperty', error)
      return undefined
    }
  }

  /**
   * 批量更新节点属性
   * @param properties 属性对象
   */
  protected updateNodeProperties(properties: Record<string, any>): void {
    try {
      this.properties = {
        ...this.properties,
        ...properties
      }
      this.onUpdate()
    } catch (error) {
      this.handleError('updateNodeProperties', error)
    }
  }

  /**
   * 触发事件
   * @param eventName 事件名称
   * @param data 事件数据
   */
  emit(eventName: string, data: any): void {
    // 这里可以实现事件触发逻辑
    // 例如，可以通过 LogicFlow 的事件系统或者自定义事件系统
    console.log(`Event emitted: ${eventName}`, data)
  }

  /**
   * 错误处理方法
   * @param method 方法名
   * @param error 错误对象
   */
  handleError(method: string, error: any): void {
    console.error(`Error in ${method}:`, error)
    // 这里可以实现更复杂的错误处理逻辑
    // 例如，记录错误日志、显示错误提示等
  }

  /**
   * 获取节点样式
   * @returns 节点样式
   */
  getNodeStyle() {
    const style = super.getNodeStyle()
    return {
      ...style,
      ...this.getCustomNodeStyle()
    }
  }

  /**
   * 获取自定义节点样式
   * @returns 自定义样式
   */
  protected getCustomNodeStyle(): Record<string, any> {
    return {
      strokeWidth: 2,
      fontSize: 14
    }
  }

  /**
   * 获取文本样式
   * @returns 文本样式
   */
  getTextStyle() {
    const style = super.getTextStyle()
    return {
      ...style,
      fontSize: 14,
      fill: '#262626'
    }
  }
}

/**
 * 基础菱形节点模型类
 * 用于条件判断等菱形节点
 * 默认提供左右两个连接点，符合 Node-RED 风格
 */
export class BaseDiamondNodeModel extends DiamondNodeModel {
  /**
   * 获取默认锚点配置
   * 默认只在左右两侧显示连接点，符合 Node-RED 风格
   * @returns 锚点配置数组
   */
  getDefaultAnchor(): ExtendedAnchorConfig[] {
    const { x, y, rx, id } = this
    return [
      {
        x: x - rx,
        y: y,
        id: `${id}_input`,
        type: 'input'
      },
      {
        x: x + rx,
        y: y,
        id: `${id}_output`,
        type: 'output'
      }
    ]
  }

  /**
   * 获取锚点样式
   * @param anchorInfo 锚点信息
   * @returns 锚点样式
   */
  getAnchorStyle(anchorInfo?: Point): Record<string, any> {
    return {
      r: 6,
      fill: '#fff',
      stroke: '#fa8c16',
      strokeWidth: 2,
      hover: {
        r: 8,
        fill: '#fa8c16',
        fillOpacity: 0.5
      }
    }
  }

  /**
   * 获取锚点连接线样式
   * @param anchorInfo 锚点信息
   * @returns 连接线样式
   */
  getAnchorLineStyle(anchorInfo?: Point): Record<string, any> {
    return {
      stroke: '#fa8c16',
      strokeWidth: 2,
      strokeDasharray: '3,3'
    }
  }

  /**
   * 节点创建时的生命周期钩子
   */
  onCreate() {
    this.emit('node:create', this)
  }

  /**
   * 节点更新时的生命周期钩子
   */
  onUpdate() {
    // 子类可以重写此方法以实现节点更新时的自定义逻辑
    this.emit('node:update', this)
  }

  /**
   * 节点删除时的生命周期钩子
   */
  onDelete() {
    // 子类可以重写此方法以实现节点删除时的自定义逻辑
    this.emit('node:delete', this)
  }

  /**
   * 统一初始化方法
   * @param data 节点数据
   */
  initNodeData(data: any) {
    // 先设置默认文本，以便父类的 formatText 可以正确处理
    if (!data.text) {
      data.text = this.getDefaultText()
    }

    super.initNodeData(data)

    // 菱形节点使用 rx 和 ry 来控制大小
    const defaultWidth = this.getDefaultWidth()
    const defaultHeight = this.getDefaultHeight()
    this.rx = data.rx || defaultWidth / 2
    this.ry = data.ry || defaultHeight / 2

    // 初始化节点属性
    this.properties = {
      data: data.properties?.data || '',
      ...this.getDefaultProperties(),
      ...data.properties
    }

    // 触发创建事件
    this.onCreate()
  }

  /**
   * 获取默认节点文本
   * @returns 默认文本
   */
  protected getDefaultText(): string {
    return '节点'
  }

  /**
   * 获取默认节点宽度
   * @returns 默认宽度
   */
  protected getDefaultWidth(): number {
    return 120
  }

  /**
   * 获取默认节点高度
   * @returns 默认高度
   */
  protected getDefaultHeight(): number {
    return 80
  }

  /**
   * 获取默认节点属性
   * @returns 默认属性
   */
  protected getDefaultProperties(): Record<string, any> {
    return {}
  }

  /**
   * 设置节点属性
   * @param key 属性键
   * @param value 属性值
   */
  setProperty(key: string, value: any): void {
    try {
      this.properties = {
        ...this.properties,
        [key]: value
      }
      this.onUpdate()
    } catch (error) {
      this.handleError('setProperty', error)
    }
  }

  /**
   * 获取节点属性
   * @param key 属性键
   * @returns 属性值
   */
  getProperty(key: string): any {
    try {
      return this.properties[key]
    } catch (error) {
      this.handleError('getProperty', error)
      return undefined
    }
  }

  /**
   * 批量更新节点属性
   * @param properties 属性对象
   */
  protected updateNodeProperties(properties: Record<string, any>): void {
    try {
      this.properties = {
        ...this.properties,
        ...properties
      }
      this.onUpdate()
    } catch (error) {
      this.handleError('updateNodeProperties', error)
    }
  }

  /**
   * 触发事件
   * @param eventName 事件名称
   * @param data 事件数据
   */
  emit(eventName: string, data: any): void {
    // 这里可以实现事件触发逻辑
    // 例如，可以通过 LogicFlow 的事件系统或者自定义事件系统
    console.log(`Event emitted: ${eventName}`, data)
  }

  /**
   * 错误处理方法
   * @param method 方法名
   * @param error 错误对象
   */
  handleError(method: string, error: any): void {
    console.error(`Error in ${method}:`, error)
    // 这里可以实现更复杂的错误处理逻辑
    // 例如，记录错误日志、显示错误提示等
  }

  /**
   * 获取节点样式
   * @returns 节点样式
   */
  getNodeStyle() {
    const style = super.getNodeStyle()
    return {
      ...style,
      ...this.getCustomNodeStyle()
    }
  }

  /**
   * 获取自定义节点样式
   * @returns 自定义样式
   */
  protected getCustomNodeStyle(): Record<string, any> {
    return {
      strokeWidth: 2,
      fontSize: 14
    }
  }

  /**
   * 获取文本样式
   * @returns 文本样式
   */
  getTextStyle() {
    const style = super.getTextStyle()
    return {
      ...style,
      fontSize: 14,
      fill: '#262626'
    }
  }
}
