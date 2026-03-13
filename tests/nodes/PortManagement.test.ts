import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  DataType,
  type PortConfig,
  type ExtendedAnchorConfig,
  type AnchorType,
} from '@/types/model/node'

vi.mock('@logicflow/core', () => {
  class MockHtmlNodeModel {
    id: string = ''
    x: number = 0
    y: number = 0
    width: number = 0
    height: number = 0
    properties: Record<string, any> = {}
    text: any = { value: '', editable: false }

    constructor(data?: any, _graphModel?: any) {
      if (data) {
        this.id = data.id || ''
        this.x = data.x || 0
        this.y = data.y || 0
        this.width = data.width || 360
        this.height = data.height || 114
        this.properties = data.properties || {}
        if (data.text) {
          if (typeof data.text === 'string') {
            this.text = { value: data.text, editable: false }
          } else {
            this.text = data.text
          }
        }
      }
    }

    initNodeData(data: any) {
      this.id = data.id || this.id
      this.x = data.x || 0
      this.y = data.y || 0
      this.width = data.width || 360
      this.height = data.height || 114
      this.properties = data.properties || {}
    }

    setAttributes() {
      this.width = this.getDefaultWidth()
      this.height = this.getDefaultHeight()
      this.text.editable = false
    }

    getDefaultWidth() {
      return 360
    }

    getDefaultHeight() {
      return 114
    }

    getNodeStyle() {
      return {}
    }

    getTextStyle() {
      return {}
    }

    setIsShowAnchor(_show: boolean) {}
  }

  return {
    HtmlNodeModel: MockHtmlNodeModel,
  }
})

import { BaseHtmlNodeModel } from '@/nodes/base/BaseHtmlNodeModel'

class TestNodeModel extends BaseHtmlNodeModel {
  protected _ports: PortConfig[] = []

  getDefaultText(): string {
    return 'Test Node'
  }

  getDefaultProperties(): Record<string, any> {
    return {}
  }

  getDefaultOutputDataType(): DataType {
    return DataType.ANY
  }

  initNodeData(data: any): void {
    super.initNodeData(data)
    this._ports = data.properties?.ports || []
  }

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
      isDynamic: true,
    }

    this._ports.push(newPort)
    this.setProperty('ports', [...this._ports])
    this.emit('node:portAdd', { node: this, port: newPort })
    return portId
  }

  removePort(portId: string): boolean {
    const initialLength = this._ports.length
    this._ports = this._ports.filter((port) => port.id !== portId)

    if (this._ports.length !== initialLength) {
      this.setProperty('ports', [...this._ports])
      this.emit('node:portRemove', { node: this, portId })
      return true
    }
    return false
  }

  updatePort(portId: string, updates: Partial<PortConfig>): boolean {
    const portIndex = this._ports.findIndex((port) => port.id === portId)

    if (portIndex !== -1) {
      this._ports[portIndex] = {
        ...this._ports[portIndex],
        ...updates,
      }
      this.setProperty('ports', [...this._ports])
      this.emit('node:portUpdate', {
        node: this,
        port: this._ports[portIndex],
      })
      return true
    }
    return false
  }

  getPort(portId: string): PortConfig | undefined {
    return this._ports.find((port) => port.id === portId)
  }

  getPortsByType(type: AnchorType): PortConfig[] {
    return this._ports.filter((port) => port.type === type)
  }

  routeDataToPort(portId: string, data: any): boolean {
    const port = this.getPort(portId)
    if (!port) return false

    this.emit('node:portData', { node: this, portId, data })
    return true
  }

  getDefaultAnchor() {
    const { x, y, width, id } = this

    if (this._ports && this._ports.length > 0) {
      return this._ports.map((port) => {
        let portX = port.x || x
        let portY = port.y || y

        if (!port.x || !port.y || port.x === x || port.y === y) {
          if (port.type === 'input') {
            portX = x - width / 2
            const inputPorts = this._ports.filter((p) => p.type === 'input')
            const portIndex = inputPorts.findIndex((p) => p.id === port.id)
            portY = y - 20 + portIndex * 20
          } else if (port.type === 'output') {
            portX = x + width / 2
            const outputPorts = this._ports.filter((p) => p.type === 'output')
            const portIndex = outputPorts.findIndex((p) => p.id === port.id)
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
}

function createTestNodeModel(ports: PortConfig[] = []): TestNodeModel {
  const nodeData = {
    id: 'test-node',
    x: 100,
    y: 100,
    width: 360,
    height: 114,
    properties: {
      ports,
    },
  }
  return new TestNodeModel(nodeData, {})
}

describe('Port Management', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('addPort', () => {
    it('should add an input port with correct properties', () => {
      const nodeModel = createTestNodeModel()

      const portId = nodeModel.addPort({
        name: 'Input 1',
        type: 'input',
        dataType: DataType.STRING,
      })

      expect(portId).toBeDefined()
      expect(portId).toMatch(/^test-node_port_/)

      const ports = nodeModel.getPorts()
      expect(ports).toHaveLength(1)
      expect(ports[0].id).toBe(portId)
      expect(ports[0].name).toBe('Input 1')
      expect(ports[0].type).toBe('input')
      expect(ports[0].dataType).toBe(DataType.STRING)
      expect(ports[0].isDynamic).toBe(true)
    })

    it('should add an output port with correct properties', () => {
      const nodeModel = createTestNodeModel()

      const portId = nodeModel.addPort({
        name: 'Output 1',
        type: 'output',
        dataType: DataType.NUMBER,
      })

      const ports = nodeModel.getPorts()
      expect(ports).toHaveLength(1)
      expect(ports[0].type).toBe('output')
      expect(ports[0].dataType).toBe(DataType.NUMBER)
    })

    it('should generate default name if not provided', () => {
      const nodeModel = createTestNodeModel()

      nodeModel.addPort({ type: 'input' })
      nodeModel.addPort({ type: 'input' })

      const ports = nodeModel.getPorts()
      expect(ports[0].name).toBe('Port 1')
      expect(ports[1].name).toBe('Port 2')
    })

    it('should emit node:portAdd event when adding port', () => {
      const nodeModel = createTestNodeModel()
      const emitSpy = vi.spyOn(nodeModel, 'emit')

      nodeModel.addPort({ name: 'Test Port', type: 'input' })

      expect(emitSpy).toHaveBeenCalledWith(
        'node:portAdd',
        expect.objectContaining({
          node: nodeModel,
          port: expect.objectContaining({
            name: 'Test Port',
            type: 'input',
          }),
        }),
      )
    })
  })

  describe('removePort', () => {
    it('should remove an existing port', () => {
      const nodeModel = createTestNodeModel()
      const portId = nodeModel.addPort({
        name: 'Test Port',
        type: 'input',
      })

      expect(nodeModel.getPorts()).toHaveLength(1)

      const result = nodeModel.removePort(portId)

      expect(result).toBe(true)
      expect(nodeModel.getPorts()).toHaveLength(0)
    })

    it('should return false when removing non-existent port', () => {
      const nodeModel = createTestNodeModel()

      const result = nodeModel.removePort('non-existent-port')

      expect(result).toBe(false)
    })

    it('should emit node:portRemove event when removing port', () => {
      const nodeModel = createTestNodeModel()
      const portId = nodeModel.addPort({ name: 'Test Port', type: 'input' })
      const emitSpy = vi.spyOn(nodeModel, 'emit')

      nodeModel.removePort(portId)

      expect(emitSpy).toHaveBeenCalledWith(
        'node:portRemove',
        expect.objectContaining({
          node: nodeModel,
          portId,
        }),
      )
    })
  })

  describe('updatePort', () => {
    it('should update port properties', () => {
      const nodeModel = createTestNodeModel()
      const portId = nodeModel.addPort({
        name: 'Old Name',
        type: 'input',
        dataType: DataType.STRING,
      })

      const result = nodeModel.updatePort(portId, {
        name: 'New Name',
        dataType: DataType.NUMBER,
      })

      expect(result).toBe(true)
      const updatedPort = nodeModel.getPort(portId)
      expect(updatedPort?.name).toBe('New Name')
      expect(updatedPort?.dataType).toBe(DataType.NUMBER)
      expect(updatedPort?.type).toBe('input')
    })

    it('should return false when updating non-existent port', () => {
      const nodeModel = createTestNodeModel()

      const result = nodeModel.updatePort('non-existent-port', {
        name: 'New Name',
      })

      expect(result).toBe(false)
    })

    it('should emit node:portUpdate event when updating port', () => {
      const nodeModel = createTestNodeModel()
      const portId = nodeModel.addPort({ name: 'Old Name', type: 'input' })
      const emitSpy = vi.spyOn(nodeModel, 'emit')

      nodeModel.updatePort(portId, { name: 'New Name' })

      expect(emitSpy).toHaveBeenCalledWith(
        'node:portUpdate',
        expect.objectContaining({
          node: nodeModel,
          port: expect.objectContaining({
            id: portId,
            name: 'New Name',
          }),
        }),
      )
    })
  })

  describe('getPortsByType', () => {
    it('should return only input ports', () => {
      const nodeModel = createTestNodeModel()
      nodeModel.addPort({ name: 'Input 1', type: 'input' })
      nodeModel.addPort({ name: 'Input 2', type: 'input' })
      nodeModel.addPort({ name: 'Output 1', type: 'output' })

      const inputPorts = nodeModel.getPortsByType('input')

      expect(inputPorts).toHaveLength(2)
      expect(inputPorts.every((port) => port.type === 'input')).toBe(true)
    })

    it('should return only output ports', () => {
      const nodeModel = createTestNodeModel()
      nodeModel.addPort({ name: 'Input 1', type: 'input' })
      nodeModel.addPort({ name: 'Output 1', type: 'output' })
      nodeModel.addPort({ name: 'Output 2', type: 'output' })

      const outputPorts = nodeModel.getPortsByType('output')

      expect(outputPorts).toHaveLength(2)
      expect(outputPorts.every((port) => port.type === 'output')).toBe(true)
    })

    it('should return empty array when no ports of specified type', () => {
      const nodeModel = createTestNodeModel()
      nodeModel.addPort({ name: 'Input 1', type: 'input' })

      const outputPorts = nodeModel.getPortsByType('output')

      expect(outputPorts).toHaveLength(0)
    })
  })

  describe('routeDataToPort', () => {
    it('should route data to existing port', () => {
      const nodeModel = createTestNodeModel()
      const portId = nodeModel.addPort({ name: 'Test Port', type: 'output' })
      const emitSpy = vi.spyOn(nodeModel, 'emit')

      const result = nodeModel.routeDataToPort(portId, { test: 'data' })

      expect(result).toBe(true)
      expect(emitSpy).toHaveBeenCalledWith(
        'node:portData',
        expect.objectContaining({
          node: nodeModel,
          portId,
          data: { test: 'data' },
        }),
      )
    })

    it('should return false for non-existent port', () => {
      const nodeModel = createTestNodeModel()

      const result = nodeModel.routeDataToPort('invalid-port-id', {
        test: 'data',
      })

      expect(result).toBe(false)
    })
  })

  describe('getDefaultAnchor', () => {
    it('should return default anchors when no ports defined', () => {
      const nodeModel = createTestNodeModel()

      const anchors = nodeModel.getDefaultAnchor()

      expect(anchors).toHaveLength(2)
      expect(anchors[0].type).toBe('input')
      expect(anchors[0].id).toBe('test-node_input')
      expect(anchors[1].type).toBe('output')
      expect(anchors[1].id).toBe('test-node_output')
    })

    it('should return anchors based on ports', () => {
      const nodeModel = createTestNodeModel()
      nodeModel.addPort({ name: 'Input 1', type: 'input' })
      nodeModel.addPort({ name: 'Input 2', type: 'input' })
      nodeModel.addPort({ name: 'Output 1', type: 'output' })
      nodeModel.addPort({ name: 'Output 2', type: 'output' })

      const anchors = nodeModel.getDefaultAnchor()

      expect(anchors).toHaveLength(4)

      const inputAnchors = anchors.filter((a) => a.type === 'input')
      const outputAnchors = anchors.filter((a) => a.type === 'output')

      expect(inputAnchors).toHaveLength(2)
      expect(outputAnchors).toHaveLength(2)
    })

    it('should position input ports on left side', () => {
      const nodeModel = createTestNodeModel()
      nodeModel.addPort({ name: 'Input 1', type: 'input' })
      nodeModel.addPort({ name: 'Input 2', type: 'input' })

      const anchors = nodeModel.getDefaultAnchor() as ExtendedAnchorConfig[]
      const inputAnchors = anchors.filter((a) => a.type === 'input')

      expect(inputAnchors[0].x).toBe(nodeModel.x - nodeModel.width / 2)
      expect(inputAnchors[1].x).toBe(nodeModel.x - nodeModel.width / 2)
      expect(inputAnchors[0].y).toBeLessThan(inputAnchors[1].y)
    })

    it('should position output ports on right side', () => {
      const nodeModel = createTestNodeModel()
      nodeModel.addPort({ name: 'Output 1', type: 'output' })
      nodeModel.addPort({ name: 'Output 2', type: 'output' })

      const anchors = nodeModel.getDefaultAnchor() as ExtendedAnchorConfig[]
      const outputAnchors = anchors.filter((a) => a.type === 'output')

      expect(outputAnchors[0].x).toBe(nodeModel.x + nodeModel.width / 2)
      expect(outputAnchors[1].x).toBe(nodeModel.x + nodeModel.width / 2)
      expect(outputAnchors[0].y).toBeLessThan(outputAnchors[1].y)
    })

    it('should include dataType in anchor config', () => {
      const nodeModel = createTestNodeModel()
      nodeModel.addPort({
        name: 'Typed Port',
        type: 'input',
        dataType: DataType.STRING,
      })

      const anchors = nodeModel.getDefaultAnchor() as ExtendedAnchorConfig[]

      expect(anchors[0].dataType).toBe(DataType.STRING)
    })
  })

  describe('setPorts', () => {
    it('should set all ports at once', () => {
      const nodeModel = createTestNodeModel()
      const newPorts: PortConfig[] = [
        { id: 'port-1', name: 'Port 1', type: 'input', x: 0, y: 0 },
        { id: 'port-2', name: 'Port 2', type: 'output', x: 100, y: 0 },
      ]

      nodeModel.setPorts(newPorts)

      const ports = nodeModel.getPorts()
      expect(ports).toHaveLength(2)
      expect(ports).toEqual(newPorts)
    })
  })

  describe('getPort', () => {
    it('should return port by id', () => {
      const nodeModel = createTestNodeModel()
      const portId = nodeModel.addPort({ name: 'Test Port', type: 'input' })

      const port = nodeModel.getPort(portId)

      expect(port).toBeDefined()
      expect(port?.id).toBe(portId)
      expect(port?.name).toBe('Test Port')
    })

    it('should return undefined for non-existent port', () => {
      const nodeModel = createTestNodeModel()

      const port = nodeModel.getPort('non-existent-port')

      expect(port).toBeUndefined()
    })
  })

  describe('integration tests', () => {
    it('should handle multiple port operations correctly', () => {
      const nodeModel = createTestNodeModel()

      const port1 = nodeModel.addPort({ name: 'Input 1', type: 'input' })
      const port2 = nodeModel.addPort({ name: 'Input 2', type: 'input' })
      const port3 = nodeModel.addPort({ name: 'Output 1', type: 'output' })

      expect(nodeModel.getPorts()).toHaveLength(3)

      nodeModel.updatePort(port1, { name: 'Updated Input 1' })
      expect(nodeModel.getPort(port1)?.name).toBe('Updated Input 1')

      nodeModel.removePort(port2)
      expect(nodeModel.getPorts()).toHaveLength(2)

      const inputPorts = nodeModel.getPortsByType('input')
      expect(inputPorts).toHaveLength(1)
      expect(inputPorts[0].id).toBe(port1)
    })

    it('should maintain port state in properties', () => {
      const nodeModel = createTestNodeModel()

      nodeModel.addPort({ name: 'Test Port', type: 'input' })

      const ports = nodeModel.properties.ports as PortConfig[]
      expect(ports).toHaveLength(1)
      expect(ports[0].name).toBe('Test Port')
    })
  })
})
