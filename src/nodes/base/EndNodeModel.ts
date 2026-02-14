import { BaseNodeModel, type ExtendedAnchorConfig } from './BaseNodeModel'
import { DataType } from '@/types/model/node'

export class EndNodeModel extends BaseNodeModel {
  isDeletable = false

  getDefaultAnchor(): ExtendedAnchorConfig[] {
    const { x, y, width, id } = this
    return [
      {
        x: x - width / 2,
        y: y,
        id: `${id}_input`,
        type: 'input'
      }
    ]
  }

  protected getDefaultText(): string {
    return '结束'
  }

  protected getDefaultProperties(): Record<string, any> {
    return {
      text: this.getDefaultText(),
      outputFormat: 'json',
      ...super.getDefaultProperties()
    }
  }

  protected getDefaultOutputDataType(): DataType {
    return DataType.ANY
  }

  initNodeData(data: any) {
    if (data.text) {
      this.properties.text = data.text
    }
    super.initNodeData(data)
  }

  updateText(text: string) {
    this.properties.text = text
    this.onUpdate()
  }
}
