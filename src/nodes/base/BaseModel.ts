import type { Point } from '@logicflow/core'
import { DataType, OutputProperty, FieldMapping } from '../../types/model/node'

export type AnchorType = 'input' | 'output'

export interface ExtendedAnchorConfig {
  x: number
  y: number
  id: string
  type?: AnchorType
  name?: string
  dataType?: DataType
  [key: string]: unknown
}

export interface PortConfig extends ExtendedAnchorConfig {
  name: string
  dataType?: DataType
  isDynamic?: boolean
}

export abstract class BaseModel {
  id: string = ''
  x: number = 0
  y: number = 0
  width: number = 0
  height: number = 0
  properties: Record<string, any> = {}
  
  protected _outputDataType: DataType = DataType.ANY
  protected _outputProperties: OutputProperty[] = []
  protected _inputFieldMappings: FieldMapping[] = []
  protected _ports: PortConfig[] = []
  
  // 生命周期方法
  onCreate(): void {
    this.emit('node:create', this)
  }
  
  onUpdate(): void {
    this.emit('node:update', this)
  }
  
  onDelete(): void {
    this.emit('node:delete', this)
  }
  
  onMount(): void {
    this.emit('node:mount', this)
  }
  
  onUnmount(): void {
    this.emit('node:unmount', this)
  }
  
  onConnect(sourceAnchorId: string, targetAnchorId: string): void {
    this.emit('node:connect', { node: this, sourceAnchorId, targetAnchorId })
  }
  
  onDisconnect(sourceAnchorId: string, targetAnchorId: string): void {
    this.emit('node:disconnect', { node: this, sourceAnchorId, targetAnchorId })
  }
  
  // 初始化节点数据
  initNodeData(data: any): void {
    if (!data.text) {
      data.text = {
        value: this.getDefaultText(),
        editable: true
      }
    } else if (typeof data.text === 'string') {
      data.text = {
        value: data.text,
        editable: true
      }
    } else if (data.text && typeof data.text === 'object') {
      data.text.editable = true
    }
    
    this.id = data.id || this.id
    this.x = data.x || 0
    this.y = data.y || 0
    this.width = data.width || this.getDefaultWidth()
    this.height = data.height || this.getDefaultHeight()
    
    this._outputDataType = data.properties?.outputDataType || this.getDefaultOutputDataType()
    this._outputProperties = data.properties?.outputProperties || []
    this._inputFieldMappings = data.properties?.inputFieldMappings || []
    this._ports = data.properties?.ports || []
    
    this.properties = {
      data: data.properties?.data || '',
      outputDataType: this._outputDataType,
      outputProperties: this._outputProperties,
      inputFieldMappings: this._inputFieldMappings,
      ports: this._ports,
      ...this.getDefaultProperties(),
      ...data.properties
    }
    
    this.onCreate()
    this.onMount()
  }
  
  // 端口管理方法
  getPorts(): PortConfig[] {
    return this._ports
  }
  
  setPorts(ports: PortConfig[]): void {
    this._ports = ports
    this.setProperty('ports', ports)
  }
  
  addPort(port: Partial<PortConfig>): string {
    const portId = `${this.id}_port_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const newPort: PortConfig = {
      ...port,
      id: portId,
      name: port.name || `Port ${this._ports.length + 1}`,
      x: port.x ?? this.x,
      y: port.y ?? this.y,
      isDynamic: true
    }
    
    this._ports.push(newPort)
    this.setProperty('ports', [...this._ports])
    this.emit('node:portAdd', { node: this, port: newPort })
    return portId
  }
  
  removePort(portId: string): boolean {
    const initialLength = this._ports.length
    this._ports = this._ports.filter(port => port.id !== portId)
    
    if (this._ports.length !== initialLength) {
      this.setProperty('ports', [...this._ports])
      this.emit('node:portRemove', { node: this, portId })
      return true
    }
    return false
  }
  
  updatePort(portId: string, updates: Partial<PortConfig>): boolean {
    const portIndex = this._ports.findIndex(port => port.id === portId)
    
    if (portIndex !== -1) {
      this._ports[portIndex] = {
        ...this._ports[portIndex],
        ...updates
      }
      this.setProperty('ports', [...this._ports])
      this.emit('node:portUpdate', { node: this, port: this._ports[portIndex] })
      return true
    }
    return false
  }
  
  getPort(portId: string): PortConfig | undefined {
    return this._ports.find(port => port.id === portId)
  }
  
  getPortsByType(type: AnchorType): PortConfig[] {
    return this._ports.filter(port => port.type === type)
  }
  
  // 端口数据路由
  routeDataToPort(portId: string, data: any): boolean {
    const port = this.getPort(portId)
    if (!port) return false
    
    // 这里可以添加数据类型验证等逻辑
    this.emit('node:portData', { node: this, portId, data })
    return true
  }
  
  // 批量路由数据到多个端口
  routeDataToPorts(portIds: string[], data: any): boolean[] {
    return portIds.map(portId => this.routeDataToPort(portId, data))
  }
  
  // 属性管理
  getProperty(key: string): any {
    try {
      return this.properties[key]
    } catch (error) {
      this.handleError('getProperty', error)
      return undefined
    }
  }
  
  setProperty(key: string, value: any): void {
    try {
      const oldValue = this.properties[key]
      this.properties = {
        ...this.properties,
        [key]: value
      }
      if (oldValue !== value) {
        this.onUpdate()
        this.emit('node:propertyChange', { node: this, key, oldValue, newValue: value })
      }
    } catch (error) {
      this.handleError('setProperty', error)
    }
  }
  
  updateProperties(properties: Record<string, any>): void {
    try {
      const oldProperties = { ...this.properties }
      this.properties = {
        ...this.properties,
        ...properties
      }
      
      const changedProperties = Object.entries(properties).filter(
        ([key, value]) => oldProperties[key] !== value
      )
      
      if (changedProperties.length > 0) {
        this.onUpdate()
        this.emit('node:propertiesChange', {
          node: this,
          changes: changedProperties
        })
      }
    } catch (error) {
      this.handleError('updateProperties', error)
    }
  }
  
  // 输出数据类型管理
  getOutputDataType(): DataType {
    const propType = this.properties?.outputDataType as DataType | undefined
    return propType || this._outputDataType || DataType.ANY
  }
  
  setOutputDataType(type: DataType): void {
    this._outputDataType = type
    this.setProperty('outputDataType', type)
  }
  
  // 输出属性管理
  getOutputProperties(): OutputProperty[] {
    const props = this.properties?.outputProperties
    if (Array.isArray(props)) {
      return props
    }
    return this._outputProperties
  }
  
  setOutputProperties(properties: OutputProperty[]): void {
    this._outputProperties = properties
    this.setProperty('outputProperties', properties)
  }
  
  getOutputFields(): OutputProperty[] {
    const outputType = this.getOutputDataType()
    if (outputType === DataType.OBJECT) {
      return this.getOutputProperties()
    }
    return [
      {
        id: `${this.id}_output`,
        name: 'output',
        type: outputType,
        required: false
      }
    ]
  }
  
  // 输入字段映射管理
  getInputFieldMappings(): FieldMapping[] {
    const mappings = this.properties?.inputFieldMappings
    if (Array.isArray(mappings)) {
      return mappings
    }
    return this._inputFieldMappings
  }
  
  setInputFieldMappings(mappings: FieldMapping[]): void {
    this._inputFieldMappings = mappings
    this.setProperty('inputFieldMappings', mappings)
  }
  
  // 事件处理
  emit(eventName: string, data: any): void {
    // 实际的事件派发会由 LogicFlow 处理，这里只是预留接口
    console.log(`Event emitted: ${eventName}`, data)
  }
  
  // 错误处理
  handleError(method: string, error: any): void {
    console.error(`Error in ${method}:`, error)
  }
  
  // 样式管理
  getNodeStyle(): Record<string, any> {
    return {
      ...this.getCustomNodeStyle()
    }
  }
  
  getTextStyle(): Record<string, any> {
    return {
      fontSize: 14,
      fill: '#262626'
    }
  }
  
  getAnchorStyle(anchorInfo?: Point): Record<string, any> {
    return {
      r: 7,
      fill: '#ffffff',
      stroke: '#1890ff',
      strokeWidth: 2,
      lineWidth: 2,
      hover: {
        r: 9,
        fill: '#1890ff',
        fillOpacity: 0.6,
        stroke: '#096dd9',
        strokeWidth: 2
      },
      // 端口类型区分
      input: {
        stroke: '#52c41a',
        hover: {
          fill: '#52c41a',
          stroke: '#389e0d'
        }
      },
      output: {
        stroke: '#1890ff',
        hover: {
          fill: '#1890ff',
          stroke: '#096dd9'
        }
      }
    }
  }
  
  getAnchorLineStyle(anchorInfo?: Point): Record<string, any> {
    return {
      stroke: '#1890ff',
      strokeWidth: 2,
      strokeDasharray: '3,3'
    }
  }
  
  // 抽象方法，由子类实现
  abstract getDefaultAnchor(): ExtendedAnchorConfig[]
  abstract getDefaultText(): string
  abstract getDefaultWidth(): number
  abstract getDefaultHeight(): number
  abstract getDefaultProperties(): Record<string, any>
  abstract getDefaultOutputDataType(): DataType
  abstract getCustomNodeStyle(): Record<string, any>
  
  // 获取节点数据，用于 LogicFlow 内部渲染
  getData(): any {
    return {
      id: this.id,
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
      properties: this.properties,
      // 注意：这里需要根据实际情况返回正确的节点类型
      // 子类应该重写此方法并添加 type 属性
    }
  }

  // 获取节点历史数据，用于 LogicFlow 撤销/重做功能
  getHistoryData(): any {
    return {
      id: this.id,
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
      properties: this.properties,
      // 注意：这里需要根据实际情况返回正确的节点类型
      // 子类应该重写此方法并添加 type 属性
    }
  }
}