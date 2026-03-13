import { HtmlNodeModel, type Point } from '@logicflow/core'
import {
  DataType,
  type OutputProperty,
  type FieldMapping,
} from '@/types/model/node'
import {
  NodeStyleCategory,
  NodeStyleConfigItem,
  NodeStyleConfig,
} from '@/types/node/style'

export type { NodeStyleCategory }
export type { NodeStyleConfigItem }
export { NodeStyleConfig }

export function getNodeStyleByCategory(
  category: NodeStyleCategory,
): NodeStyleConfigItem {
  return NodeStyleConfig[category] || NodeStyleConfig.flow
}

export class BaseHtmlNodeModel extends HtmlNodeModel {
  protected _outputDataType: DataType = DataType.ANY
  protected _outputProperties: OutputProperty[] = []
  protected _inputFieldMappings: FieldMapping[] = []
  protected _ports: any[] = []
  protected _category: NodeStyleCategory = 'flow'
  protected _savedHeight: number | null = null
  protected _hasCompletedFirstRender: boolean = false

  constructor(data?: any, graphModel?: any) {
    super(data, graphModel)
    if (data) {
      this.initNodeData(data)
    }
  }

  setAttributes() {
    this.width = this.getDefaultWidth()
    this.height = this._savedHeight || this.getDefaultHeight()
    this.text.editable = false
  }

  initNodeData(data: any) {
    super.initNodeData(data)

    this.setIsShowAnchor(true)

    if (!this.text) {
      this.text = { value: '', x: 0, y: 0, editable: false }
    } else if (typeof this.text === 'string') {
      this.text = { value: this.text, x: 0, y: 0, editable: false }
    }

    if (data.text) {
      const textValue =
        typeof data.text === 'string' ? data.text : data.text?.value
      if (textValue) {
        this.text.value = textValue
      }
    }

    this._outputDataType =
      data.properties?.outputDataType || this.getDefaultOutputDataType()
    this._outputProperties = data.properties?.outputProperties || []
    this._inputFieldMappings = data.properties?.inputFieldMappings || []
    this._ports = data.properties?.ports || []
    this._savedHeight = data.properties?.height || data.height || null
    this._hasCompletedFirstRender =
      data.properties?._hasCompletedFirstRender || false

    this.properties = {
      data: data.properties?.data || '',
      outputDataType: this._outputDataType,
      outputProperties: this._outputProperties,
      inputFieldMappings: this._inputFieldMappings,
      ports: this._ports,
      ...this.getDefaultProperties(),
      ...data.properties,
    }

    this.onCreate()
    this.onMount()
  }

  getDefaultAnchor() {
    const { x, y, width, id } = this

    if (this._ports && this._ports.length > 0) {
      return this._ports.map((port: any) => {
        let portX = port.x || x
        let portY = port.y || y

        if (!port.x || !port.y || port.x === x || port.y === y) {
          if (port.type === 'input') {
            portX = x - width / 2
            const inputPorts = this._ports.filter(
              (p: any) => p.type === 'input',
            )
            const portIndex = inputPorts.findIndex((p: any) => p.id === port.id)
            portY = y - 20 + portIndex * 20
          } else if (port.type === 'output') {
            portX = x + width / 2
            const outputPorts = this._ports.filter(
              (p: any) => p.type === 'output',
            )
            const portIndex = outputPorts.findIndex(
              (p: any) => p.id === port.id,
            )
            portY = y - 20 + portIndex * 20
          }
        }

        return {
          x: portX,
          y: portY,
          id: port.id,
          type: port.type,
          name: port.name,
          dataType: port.dataType,
        }
      })
    }

    return [
      {
        x: x - width / 2,
        y: y,
        id: `${id}_input`,
        type: 'input' as const,
        name: '输入',
      },
      {
        x: x + width / 2,
        y: y,
        id: `${id}_output`,
        type: 'output' as const,
        name: '输出',
      },
    ]
  }

  getDefaultWidth(): number {
    return 360
  }

  getDefaultHeight(): number {
    return 114
  }
  getDefaultText(): string {
    return '节点'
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
      outputDataType: type,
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
      outputProperties: properties,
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
        required: false,
      },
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
      inputFieldMappings: mappings,
    }
    this.onUpdate()
  }

  getProperty(key: string): any {
    return this.properties[key]
  }

  setProperty(key: string, value: any): void {
    this.properties = {
      ...this.properties,
      [key]: value,
    }
    this.onUpdate()
  }

  setAllProperties(properties: Record<string, any>): void {
    this.properties = {
      ...this.properties,
      ...properties,
    }
    this.onUpdate()
  }

  setSavedHeight(height: number): void {
    this._savedHeight = height
    this.properties = {
      ...this.properties,
      height: height,
    }
  }

  setHasCompletedFirstRender(value: boolean): void {
    this._hasCompletedFirstRender = value
    this.properties = {
      ...this.properties,
      _hasCompletedFirstRender: value,
    }
  }

  getNodeStyleCategory(): NodeStyleCategory {
    return this._category
  }

  setNodeCategory(category: NodeStyleCategory): void {
    this._category = category
  }

  getStyleConfig(): NodeStyleConfigItem {
    return getNodeStyleByCategory(this._category)
  }

  getAnchorStyle(anchorInfo?: Point): Record<string, any> {
    const categoryStyle = this.getStyleConfig()
    return {
      r: 4,
      fill: '#fff',
      stroke: categoryStyle.stroke,
      strokeWidth: 2,
      hover: {
        r: 6,
        fill: categoryStyle.stroke,
        fillOpacity: 0.3,
        stroke: categoryStyle.stroke,
        strokeWidth: 2,
      },
    }
  }

  getAnchorLineStyle(anchorInfo?: Point): Record<string, any> {
    const categoryStyle = this.getStyleConfig()
    return {
      stroke: categoryStyle.stroke,
      strokeWidth: 2,
      strokeDasharray: '3,3',
    }
  }

  setHovered(flag: boolean = true): void {
    this.isHovered = flag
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

  updateText(text: string) {
    this.text = {
      ...this.text,
      value: text,
    }
    this.properties = {
      ...this.properties,
      text: text,
    }
    this.onUpdate()
  }

  emit(eventName: string, data: any): void {
    console.log(`Event emitted: ${eventName}`, data)
  }

  handleError(method: string, error: any): void {
    console.error(`Error in ${method}:`, error)
  }
}
