/*
 * @Author: xyj
 * @Date: 2026-02-16 10:17:00
 * @LastEditors: xyj
 * @LastEditTime: 2026-02-16 10:29:05
 * @Description: 文件说明
 */
import { RectNodeModel } from '@logicflow/core'
import { BaseNodeModel } from './BaseNodeModel'
import type { ExtendedAnchorConfig } from './BaseModel'
import { DataType, type InputVariable } from '../../types/model/node'

export class StartNodeModel extends BaseNodeModel {
  isDeletable = false

  constructor(data?: any, graphModel?: any) {
    super(data, graphModel)
  }

  getDefaultAnchor(): ExtendedAnchorConfig[] {
    const { x, y, width, id } = this

    if (this._ports && this._ports.length > 0) {
      return this._ports.map(port => {
        let portX = port.x || x
        let portY = port.y || y

        if (!port.x || !port.y) {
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
        x: x + width / 2,
        y: y,
        id: `${id}_output`,
        type: 'output' as const,
        name: '输出'
      }
    ]
  }

  getDefaultText(): string {
    return '开始'
  }

  getDefaultProperties(): Record<string, any> {
    return {
      text: this.getDefaultText(),
      inputVariables: [] as InputVariable[]
    }
  }

  getDefaultOutputDataType(): DataType {
    return DataType.ANY
  }

  initNodeData(data: any) {
    super.initNodeData(data)
    if (data.text) {
      this.setProperty('text', data.text)
    }
  }

  updateText(text: string) {
    this.setProperty('text', text)
  }
}
