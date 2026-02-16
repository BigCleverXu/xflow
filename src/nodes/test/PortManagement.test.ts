import { describe, it, expect } from 'vitest'
import { BaseNodeModel } from '../base/BaseNodeModel'
import { DataType } from '../../types/model/node'

describe('Port Management', () => {
  // 创建一个测试用的节点模型类
  class TestNodeModel extends BaseNodeModel {
    getDefaultText(): string {
      return 'Test Node'
    }
  }

  it('should be able to add ports', () => {
    const nodeModel = new TestNodeModel()
    nodeModel.initNodeData({ id: 'test-node', x: 100, y: 100, width: 140, height: 80 })

    // 添加一个输入端口
    const inputPortId = nodeModel.addPort({
      name: 'Input 1',
      type: 'input',
      dataType: DataType.STRING
    })

    // 添加一个输出端口
    const outputPortId = nodeModel.addPort({
      name: 'Output 1',
      type: 'output',
      dataType: DataType.NUMBER
    })

    const ports = nodeModel.getPorts()
    expect(ports).toHaveLength(2)
    expect(ports[0].id).toBe(inputPortId)
    expect(ports[0].name).toBe('Input 1')
    expect(ports[0].type).toBe('input')
    expect(ports[0].dataType).toBe(DataType.STRING)
    expect(ports[1].id).toBe(outputPortId)
    expect(ports[1].name).toBe('Output 1')
    expect(ports[1].type).toBe('output')
    expect(ports[1].dataType).toBe(DataType.NUMBER)
  })

  it('should be able to remove ports', () => {
    const nodeModel = new TestNodeModel()
    nodeModel.initNodeData({ id: 'test-node', x: 100, y: 100, width: 140, height: 80 })

    // 添加一个端口
    const portId = nodeModel.addPort({
      name: 'Test Port',
      type: 'input'
    })

    // 验证端口已添加
    expect(nodeModel.getPorts()).toHaveLength(1)

    // 删除端口
    const result = nodeModel.removePort(portId)
    expect(result).toBe(true)
    expect(nodeModel.getPorts()).toHaveLength(0)
  })

  it('should be able to update ports', () => {
    const nodeModel = new TestNodeModel()
    nodeModel.initNodeData({ id: 'test-node', x: 100, y: 100, width: 140, height: 80 })

    // 添加一个端口
    const portId = nodeModel.addPort({
      name: 'Old Name',
      type: 'input',
      dataType: DataType.STRING
    })

    // 更新端口
    const result = nodeModel.updatePort(portId, {
      name: 'New Name',
      dataType: DataType.NUMBER
    })

    expect(result).toBe(true)
    const updatedPort = nodeModel.getPort(portId)
    expect(updatedPort).toBeDefined()
    expect(updatedPort?.name).toBe('New Name')
    expect(updatedPort?.dataType).toBe(DataType.NUMBER)
  })

  it('should be able to get ports by type', () => {
    const nodeModel = new TestNodeModel()
    nodeModel.initNodeData({ id: 'test-node', x: 100, y: 100, width: 140, height: 80 })

    // 添加输入和输出端口
    nodeModel.addPort({ name: 'Input 1', type: 'input' })
    nodeModel.addPort({ name: 'Input 2', type: 'input' })
    nodeModel.addPort({ name: 'Output 1', type: 'output' })

    const inputPorts = nodeModel.getPortsByType('input')
    const outputPorts = nodeModel.getPortsByType('output')

    expect(inputPorts).toHaveLength(2)
    expect(outputPorts).toHaveLength(1)
    expect(inputPorts.every(port => port.type === 'input')).toBe(true)
    expect(outputPorts.every(port => port.type === 'output')).toBe(true)
  })

  it('should be able to route data to ports', () => {
    const nodeModel = new TestNodeModel()
    nodeModel.initNodeData({ id: 'test-node', x: 100, y: 100, width: 140, height: 80 })

    // 添加一个端口
    const portId = nodeModel.addPort({ name: 'Test Port', type: 'output' })

    // 测试数据路由
    const result = nodeModel.routeDataToPort(portId, { test: 'data' })
    expect(result).toBe(true)

    // 测试路由到不存在的端口
    const invalidResult = nodeModel.routeDataToPort('invalid-port-id', { test: 'data' })
    expect(invalidResult).toBe(false)
  })

  it('should calculate port positions correctly', () => {
    const nodeModel = new TestNodeModel()
    nodeModel.initNodeData({ id: 'test-node', x: 100, y: 100, width: 140, height: 80 })

    // 添加多个输入和输出端口
    nodeModel.addPort({ name: 'Input 1', type: 'input' })
    nodeModel.addPort({ name: 'Input 2', type: 'input' })
    nodeModel.addPort({ name: 'Output 1', type: 'output' })
    nodeModel.addPort({ name: 'Output 2', type: 'output' })

    // 获取锚点配置
    const anchors = nodeModel.getDefaultAnchor()
    expect(anchors).toHaveLength(4)

    // 验证输入端口位置
    const inputAnchors = anchors.filter(anchor => anchor.type === 'input')
    expect(inputAnchors[0].y).toBeLessThan(inputAnchors[1].y) // Input 1 应该在 Input 2 上方

    // 验证输出端口位置
    const outputAnchors = anchors.filter(anchor => anchor.type === 'output')
    expect(outputAnchors[0].y).toBeLessThan(outputAnchors[1].y) // Output 1 应该在 Output 2 上方
  })
})
