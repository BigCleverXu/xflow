import { describe, it, expect, vi } from 'vitest'
import { nodeRegistry } from '@/nodes/registry'
import { DataType } from '@/types/model/node'

import '@/nodes/serialize'

describe('SerializeNodeModel', () => {
  it('should have serialize node registered in the registry', () => {
    const dataNodes = nodeRegistry.getNodesByCategory('data')
    const serializeNode = dataNodes.find(
      (node) => node.type === 'serialize-node',
    )
    expect(serializeNode).toBeDefined()
    expect(serializeNode?.type).toBe('serialize-node')
  })

  it('should return correct default text', () => {
    const dataNodes = nodeRegistry.getNodesByCategory('data')
    const serializeNode = dataNodes.find(
      (node) => node.type === 'serialize-node',
    )
    const ModelClass = serializeNode?.model
    expect(ModelClass).toBeDefined()

    const proto = ModelClass!.prototype as any
    expect(proto.getDefaultText.call({})).toBe('序列化')
  })

  it('should return correct default properties', () => {
    const dataNodes = nodeRegistry.getNodesByCategory('data')
    const serializeNode = dataNodes.find(
      (node) => node.type === 'serialize-node',
    )
    const ModelClass = serializeNode?.model

    const proto = ModelClass!.prototype as any
    const props = proto.getDefaultProperties.call({})

    expect(props.inputValue).toBeDefined()
    expect(props.inputValue.valueType).toBe('node')
  })

  it('should return correct default output data type', () => {
    const dataNodes = nodeRegistry.getNodesByCategory('data')
    const serializeNode = dataNodes.find(
      (node) => node.type === 'serialize-node',
    )
    const ModelClass = serializeNode?.model

    const proto = ModelClass!.prototype as any
    expect(proto.getDefaultOutputDataType.call({})).toBe(DataType.OBJECT)
  })

  it('should return output properties with outputData field', () => {
    const dataNodes = nodeRegistry.getNodesByCategory('data')
    const serializeNode = dataNodes.find(
      (node) => node.type === 'serialize-node',
    )
    const ModelClass = serializeNode?.model

    const mockThis = {
      id: 'test-serialize-node',
    }

    const proto = ModelClass!.prototype as any
    const outputProps = proto.getOutputProperties.call(mockThis)

    expect(outputProps).toHaveLength(1)
    expect(outputProps[0].name).toBe('outputData')
    expect(outputProps[0].type).toBe(DataType.STRING)
  })

  it('should register serialize node to LogicFlow correctly', () => {
    const mockLf = {
      register: vi.fn(),
    }

    nodeRegistry.registerToLogicFlow({ lf: mockLf as any })

    const dataNodes = nodeRegistry.getNodesByCategory('data')
    const serializeNode = dataNodes.find(
      (node) => node.type === 'serialize-node',
    )

    expect(mockLf.register).toHaveBeenCalledWith({
      type: serializeNode?.type,
      view: serializeNode?.view,
      model: serializeNode?.model,
    })
  })
})
