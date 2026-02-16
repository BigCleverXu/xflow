import { RectNodeModel, type Point } from '@logicflow/core'
import { BaseModel, type ExtendedAnchorConfig } from './BaseModel'
import { DataType, type OutputProperty, type FieldMapping } from '../../types/model/node'

export class BaseNodeModel extends RectNodeModel {
  protected _outputDataType: DataType = DataType.ANY
  protected _outputProperties: OutputProperty[] = []
  protected _inputFieldMappings: FieldMapping[] = []
  protected _ports: any[] = []

  constructor(data?: any, graphModel?: any) {
    super(data, graphModel)
    if (data) {
      this.initNodeData(data)
    }
  }

  initNodeData(data: any) {
    super.initNodeData(data)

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

  getDefaultAnchor(): ExtendedAnchorConfig[] {
    const { x, y, width, id } = this

    if (this._ports && this._ports.length > 0) {
      return this._ports.map(port => {
        let portX = port.x || x
        let portY = port.y || y

        if (!port.x || !port.y || port.x === x || port.y === y) {
          if (port.type === 'input') {
            portX = x - width / 2
            const inputPorts = this._ports.filter(p => p.type === 'input')
            const portIndex = inputPorts.findIndex(p => p.id === port.id)
            portY = y - 20 + portIndex * 20
          } else if (port.type === 'output') {
            portX = x + width / 2
            const outputPorts = this._ports.filter(p => p.type === 'output')
            const portIndex = outputPorts.findIndex(p => p.id === port.id)
            portY = y - 20 + portIndex * 20
          }
        }

        return {
          x: portX,
          y: portY,
          id: port.id,
          type: port.type,
          name: port.name,
          dataType: port.dataType
        }
      })
    }

    return [
      {
        x: x - width / 2,
        y: y,
        id: `${id}_input`,
        type: 'input' as const,
        name: '输入'
      },
      {
        x: x + width / 2,
        y: y,
        id: `${id}_output`,
        type: 'output' as const,
        name: '输出'
      }
    ]
  }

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

  getAnchorLineStyle(anchorInfo?: Point): Record<string, any> {
    return {
      stroke: '#1890ff',
      strokeWidth: 2,
      strokeDasharray: '3,3'
    }
  }

  getDefaultText(): string {
    return '节点'
  }

  getDefaultWidth(): number {
    return 140
  }

  getDefaultHeight(): number {
    return 80
  }

  protected getDefaultRadius(): number {
    return 8
  }

  getDefaultProperties(): Record<string, any> {
    return {}
  }

  getDefaultOutputDataType(): DataType {
    return DataType.ANY
  }

  getOutputDataType(): DataType {
    const propType = this.properties?.outputDataType as DataType | undefined
    return propType || this._outputDataType || DataType.ANY
  }

  setOutputDataType(type: DataType): void {
    this._outputDataType = type
    this.properties = {
      ...this.properties,
      outputDataType: type
    }
    this.onUpdate()
  }

  getOutputProperties(): OutputProperty[] {
    const props = this.properties?.outputProperties
    if (Array.isArray(props)) {
      return props
    }
    return this._outputProperties
  }

  setOutputProperties(properties: OutputProperty[]): void {
    this._outputProperties = properties
    this.properties = {
      ...this.properties,
      outputProperties: properties
    }
    this.onUpdate()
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

  getInputFieldMappings(): FieldMapping[] {
    const mappings = this.properties?.inputFieldMappings
    if (Array.isArray(mappings)) {
      return mappings
    }
    return this._inputFieldMappings
  }

  setInputFieldMappings(mappings: FieldMapping[]): void {
    this._inputFieldMappings = mappings
    this.properties = {
      ...this.properties,
      inputFieldMappings: mappings
    }
    this.onUpdate()
  }

  getProperty(key: string): any {
    return this.properties[key]
  }

  setProperty(key: string, value: any): void {
    this.properties = {
      ...this.properties,
      [key]: value
    }
    this.onUpdate()
  }

  updateProperties(properties: Record<string, any>): void {
    this.properties = {
      ...this.properties,
      ...properties
    }
    this.onUpdate()
  }

  getCustomNodeStyle(): Record<string, any> {
    return {
      strokeWidth: 2,
      fontSize: 14
    }
  }

  getNodeStyle() {
    const style = super.getNodeStyle()
    return {
      ...style,
      ...this.getCustomNodeStyle()
    }
  }

  getTextStyle() {
    const style = super.getTextStyle()
    return {
      ...style,
      fontSize: 14,
      fill: '#262626'
    }
  }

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

  emit(eventName: string, data: any): void {
    console.log(`Event emitted: ${eventName}`, data)
  }

  handleError(method: string, error: any): void {
    console.error(`Error in ${method}:`, error)
  }
}

export class BaseDiamondNodeModel extends RectNodeModel {
  protected _outputDataType: DataType = DataType.ANY
  protected _outputProperties: OutputProperty[] = []
  protected _inputFieldMappings: FieldMapping[] = []
  protected _ports: any[] = []

  constructor(data?: any, graphModel?: any) {
    super(data, graphModel)
    if (data) {
      this.initNodeData(data)
    }
  }

  initNodeData(data: any) {
    super.initNodeData(data)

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

  getDefaultAnchor(): ExtendedAnchorConfig[] {
    const { x, y, rx, ry, id } = this

    if (this._ports && this._ports.length > 0) {
      return this._ports.map(port => {
        let portX = port.x || x
        let portY = port.y || y

        if (!port.x || !port.y) {
          if (port.type === 'input') {
            portX = x - rx
            const inputPorts = this._ports.filter(p => p.type === 'input')
            const portIndex = inputPorts.findIndex(p => p.id === port.id)
            portY = y - 15 + portIndex * 15
          } else if (port.type === 'output') {
            portX = x + rx
            const outputPorts = this._ports.filter(p => p.type === 'output')
            const portIndex = outputPorts.findIndex(p => p.id === port.id)
            portY = y - 15 + portIndex * 15
          }
        }

        return {
          x: portX,
          y: portY,
          id: port.id,
          type: port.type,
          name: port.name,
          dataType: port.dataType
        }
      })
    }

    return [
      {
        x: x - rx,
        y: y,
        id: `${id}_input`,
        type: 'input' as const,
        name: '输入'
      },
      {
        x: x + rx,
        y: y,
        id: `${id}_output`,
        type: 'output' as const,
        name: '输出'
      }
    ]
  }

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

  getAnchorLineStyle(anchorInfo?: Point): Record<string, any> {
    return {
      stroke: '#fa8c16',
      strokeWidth: 2,
      strokeDasharray: '3,3'
    }
  }

  getDefaultText(): string {
    return '节点'
  }

  getDefaultWidth(): number {
    return 120
  }

  getDefaultHeight(): number {
    return 80
  }

  getDefaultProperties(): Record<string, any> {
    return {}
  }

  getDefaultOutputDataType(): DataType {
    return DataType.ANY
  }

  getOutputDataType(): DataType {
    const propType = this.properties?.outputDataType as DataType | undefined
    return propType || this._outputDataType || DataType.ANY
  }

  setOutputDataType(type: DataType): void {
    this._outputDataType = type
    this.properties = {
      ...this.properties,
      outputDataType: type
    }
    this.onUpdate()
  }

  getOutputProperties(): OutputProperty[] {
    const props = this.properties?.outputProperties
    if (Array.isArray(props)) {
      return props
    }
    return this._outputProperties
  }

  setOutputProperties(properties: OutputProperty[]): void {
    this._outputProperties = properties
    this.properties = {
      ...this.properties,
      outputProperties: properties
    }
    this.onUpdate()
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

  getInputFieldMappings(): FieldMapping[] {
    const mappings = this.properties?.inputFieldMappings
    if (Array.isArray(mappings)) {
      return mappings
    }
    return this._inputFieldMappings
  }

  setInputFieldMappings(mappings: FieldMapping[]): void {
    this._inputFieldMappings = mappings
    this.properties = {
      ...this.properties,
      inputFieldMappings: mappings
    }
    this.onUpdate()
  }

  getProperty(key: string): any {
    return this.properties[key]
  }

  setProperty(key: string, value: any): void {
    this.properties = {
      ...this.properties,
      [key]: value
    }
    this.onUpdate()
  }

  updateProperties(properties: Record<string, any>): void {
    this.properties = {
      ...this.properties,
      ...properties
    }
    this.onUpdate()
  }

  getCustomNodeStyle(): Record<string, any> {
    return {
      strokeWidth: 2,
      fontSize: 14
    }
  }

  getNodeStyle() {
    const style = super.getNodeStyle()
    return {
      ...style,
      ...this.getCustomNodeStyle()
    }
  }

  getTextStyle() {
    const style = super.getTextStyle()
    return {
      ...style,
      fontSize: 14,
      fill: '#262626'
    }
  }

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

  emit(eventName: string, data: any): void {
    console.log(`Event emitted: ${eventName}`, data)
  }

  handleError(method: string, error: any): void {
    console.error(`Error in ${method}:`, error)
  }
}
