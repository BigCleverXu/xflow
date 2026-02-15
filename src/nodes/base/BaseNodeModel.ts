import { RectNodeModel, DiamondNodeModel } from '@logicflow/core'
import type { Point } from '@logicflow/core'
import { DataType, OutputProperty, FieldMapping } from '@/types/model/node'

export type AnchorType = 'input' | 'output'

export interface ExtendedAnchorConfig {
  x: number
  y: number
  id: string
  type?: AnchorType
  [key: string]: unknown
}

export class BaseNodeModel extends RectNodeModel {
  protected _outputDataType: DataType = DataType.ANY
  protected _outputProperties: OutputProperty[] = []
  protected _inputFieldMappings: FieldMapping[] = []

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

  onCreate() {
    this.emit('node:create', this)
  }

  onUpdate() {
    this.emit('node:update', this)
  }

  onDelete() {
    this.emit('node:delete', this)
  }

  initNodeData(data: any) {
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

    super.initNodeData(data)

    this.width = data.width || this.getDefaultWidth()
    this.height = data.height || this.getDefaultHeight()
    this.radius = data.radius || this.getDefaultRadius()

    this._outputDataType = data.properties?.outputDataType || this.getDefaultOutputDataType()
    this._outputProperties = data.properties?.outputProperties || []
    this._inputFieldMappings = data.properties?.inputFieldMappings || []

    this.properties = {
      data: data.properties?.data || '',
      outputDataType: this._outputDataType,
      outputProperties: this._outputProperties,
      inputFieldMappings: this._inputFieldMappings,
      ...this.getDefaultProperties(),
      ...data.properties
    }

    this.onCreate()
  }

  protected getDefaultText(): string {
    return '节点'
  }

  protected getDefaultWidth(): number {
    return 140
  }

  protected getDefaultHeight(): number {
    return 80
  }

  protected getDefaultRadius(): number {
    return 8
  }

  protected getDefaultProperties(): Record<string, any> {
    return {}
  }

  protected getDefaultOutputDataType(): DataType {
    return DataType.ANY
  }

  getOutputDataType(): DataType {
    const propType = this.properties?.outputDataType as DataType | undefined
    return propType || this._outputDataType || DataType.ANY
  }

  setOutputDataType(type: DataType): void {
    this._outputDataType = type
    this.setProperty('outputDataType', type)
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

  getProperty(key: string): any {
    try {
      return this.properties[key]
    } catch (error) {
      this.handleError('getProperty', error)
      return undefined
    }
  }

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

  emit(eventName: string, data: any): void {
    console.log(`Event emitted: ${eventName}`, data)
  }

  handleError(method: string, error: any): void {
    console.error(`Error in ${method}:`, error)
  }

  getNodeStyle() {
    const style = super.getNodeStyle()
    return {
      ...style,
      ...this.getCustomNodeStyle()
    }
  }

  protected getCustomNodeStyle(): Record<string, any> {
    return {
      strokeWidth: 2,
      fontSize: 14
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
}

export class BaseDiamondNodeModel extends DiamondNodeModel {
  protected _outputDataType: DataType = DataType.ANY
  protected _outputProperties: OutputProperty[] = []
  protected _inputFieldMappings: FieldMapping[] = []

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

  onCreate() {
    this.emit('node:create', this)
  }

  onUpdate() {
    this.emit('node:update', this)
  }

  onDelete() {
    this.emit('node:delete', this)
  }

  initNodeData(data: any) {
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

    super.initNodeData(data)

    const defaultWidth = this.getDefaultWidth()
    const defaultHeight = this.getDefaultHeight()
    this.rx = data.rx || defaultWidth / 2
    this.ry = data.ry || defaultHeight / 2

    this._outputDataType = data.properties?.outputDataType || this.getDefaultOutputDataType()
    this._outputProperties = data.properties?.outputProperties || []
    this._inputFieldMappings = data.properties?.inputFieldMappings || []

    this.properties = {
      data: data.properties?.data || '',
      outputDataType: this._outputDataType,
      outputProperties: this._outputProperties,
      inputFieldMappings: this._inputFieldMappings,
      ...this.getDefaultProperties(),
      ...data.properties
    }

    this.onCreate()
  }

  protected getDefaultText(): string {
    return '节点'
  }

  protected getDefaultWidth(): number {
    return 120
  }

  protected getDefaultHeight(): number {
    return 80
  }

  protected getDefaultProperties(): Record<string, any> {
    return {}
  }

  protected getDefaultOutputDataType(): DataType {
    return DataType.ANY
  }

  getOutputDataType(): DataType {
    const propType = this.properties?.outputDataType as DataType | undefined
    return propType || this._outputDataType || DataType.ANY
  }

  setOutputDataType(type: DataType): void {
    this._outputDataType = type
    this.setProperty('outputDataType', type)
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

  getProperty(key: string): any {
    try {
      return this.properties[key]
    } catch (error) {
      this.handleError('getProperty', error)
      return undefined
    }
  }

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

  emit(eventName: string, data: any): void {
    console.log(`Event emitted: ${eventName}`, data)
  }

  handleError(method: string, error: any): void {
    console.error(`Error in ${method}:`, error)
  }

  getNodeStyle() {
    const style = super.getNodeStyle()
    return {
      ...style,
      ...this.getCustomNodeStyle()
    }
  }

  protected getCustomNodeStyle(): Record<string, any> {
    return {
      strokeWidth: 2,
      fontSize: 14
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
}
