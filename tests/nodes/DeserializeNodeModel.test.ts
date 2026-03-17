import { describe, it, expect, vi } from 'vitest'
import { nodeRegistry } from '@/nodes/registry'
import { DataType } from '@/types/model/node'

import '@/config/nodeLibrary'

describe('DeserializeNodeModel', () => {
  it('应该在注册表中注册反序列化节点', () => {
    const dataNodes = nodeRegistry.getNodesByCategory('data')
    const deserializeNode = dataNodes.find(
      (node) => node.type === 'deserialize-node',
    )
    expect(deserializeNode).toBeDefined()
    expect(deserializeNode?.type).toBe('deserialize-node')
  })

  it('应该返回正确的默认文本', () => {
    const dataNodes = nodeRegistry.getNodesByCategory('data')
    const deserializeNode = dataNodes.find(
      (node) => node.type === 'deserialize-node',
    )
    const ModelClass = deserializeNode?.model
    expect(ModelClass).toBeDefined()

    const proto = ModelClass!.prototype as any
    expect(proto.getDefaultText.call({})).toBe('反序列化')
  })

  it('应该返回包含 outputData 的正确默认属性', () => {
    const dataNodes = nodeRegistry.getNodesByCategory('data')
    const deserializeNode = dataNodes.find(
      (node) => node.type === 'deserialize-node',
    )
    const ModelClass = deserializeNode?.model

    const proto = ModelClass!.prototype as any
    const props = proto.getDefaultProperties.call({})

    expect(props.inputValue).toBeDefined()
    expect(props.inputValue.valueType).toBe('node')
    expect(props.outputTypeConfig).toBeDefined()
    expect(props.outputTypeConfig.properties).toBeDefined()
    expect(props.outputTypeConfig.properties).toHaveLength(1)
    expect(props.outputTypeConfig.properties[0].name).toBe('outputData')
    expect(props.outputTypeConfig.properties[0].type).toBe(DataType.OBJECT)
  })

  it('应该返回正确的默认输出数据类型', () => {
    const dataNodes = nodeRegistry.getNodesByCategory('data')
    const deserializeNode = dataNodes.find(
      (node) => node.type === 'deserialize-node',
    )
    const ModelClass = deserializeNode?.model

    const proto = ModelClass!.prototype as any
    expect(proto.getDefaultOutputDataType.call({})).toBe(DataType.OBJECT)
  })

  it('应该返回包含 outputData 字段的输出属性', () => {
    const dataNodes = nodeRegistry.getNodesByCategory('data')
    const deserializeNode = dataNodes.find(
      (node) => node.type === 'deserialize-node',
    )
    const ModelClass = deserializeNode?.model

    const mockThis = {
      id: 'test-deserialize-node',
    }

    const proto = ModelClass!.prototype as any
    const outputProps = proto.getOutputProperties.call(mockThis)

    expect(outputProps).toHaveLength(1)
    expect(outputProps[0].name).toBe('outputData')
    expect(outputProps[0].type).toBe(DataType.OBJECT)
  })

  it('当 outputTypeConfig 变化时应该更新输出属性类型', () => {
    const dataNodes = nodeRegistry.getNodesByCategory('data')
    const deserializeNode = dataNodes.find(
      (node) => node.type === 'deserialize-node',
    )
    const ModelClass = deserializeNode?.model

    const mockThis = {
      id: 'test-deserialize-node',
      properties: {
        outputTypeConfig: {
          properties: [
            {
              id: 'prop1',
              name: 'outputData',
              type: DataType.ARRAY,
              required: false,
            },
          ],
        },
      },
    }

    const proto = ModelClass!.prototype as any
    const outputProps = proto.getOutputProperties.call(mockThis)

    expect(outputProps).toHaveLength(1)
    expect(outputProps[0].name).toBe('outputData')
    expect(outputProps[0].type).toBe(DataType.ARRAY)
  })

  it('应该从 outputTypeConfig 生成包含子属性的输出属性', () => {
    const dataNodes = nodeRegistry.getNodesByCategory('data')
    const deserializeNode = dataNodes.find(
      (node) => node.type === 'deserialize-node',
    )
    const ModelClass = deserializeNode?.model

    const mockThis = {
      id: 'test-deserialize-node',
      properties: {
        outputTypeConfig: {
          properties: [
            {
              id: 'prop1',
              name: 'outputData',
              type: DataType.OBJECT,
              required: false,
              children: [
                {
                  id: 'child1',
                  name: 'userName',
                  type: DataType.STRING,
                  required: true,
                },
                {
                  id: 'child2',
                  name: 'age',
                  type: DataType.NUMBER,
                  required: false,
                },
              ],
            },
          ],
        },
      },
    }

    const proto = ModelClass!.prototype as any
    const outputProps = proto.getOutputProperties.call(mockThis)

    expect(outputProps).toHaveLength(1)
    expect(outputProps[0].name).toBe('outputData')
    expect(outputProps[0].type).toBe(DataType.OBJECT)
    expect(outputProps[0].children).toBeDefined()
    expect(outputProps[0].children).toHaveLength(2)
    expect(outputProps[0].children[0].name).toBe('userName')
    expect(outputProps[0].children[1].name).toBe('age')
  })

  it('应该处理嵌套对象属性', () => {
    const dataNodes = nodeRegistry.getNodesByCategory('data')
    const deserializeNode = dataNodes.find(
      (node) => node.type === 'deserialize-node',
    )
    const ModelClass = deserializeNode?.model

    const mockThis = {
      id: 'test-deserialize-node',
      properties: {
        outputTypeConfig: {
          properties: [
            {
              id: 'prop1',
              name: 'outputData',
              type: DataType.OBJECT,
              required: false,
              children: [
                {
                  id: 'child1',
                  name: 'user',
                  type: DataType.OBJECT,
                  required: true,
                  children: [
                    {
                      id: 'sub1',
                      name: 'name',
                      type: DataType.STRING,
                      required: true,
                    },
                    {
                      id: 'sub2',
                      name: 'email',
                      type: DataType.STRING,
                      required: false,
                    },
                  ],
                },
              ],
            },
          ],
        },
      },
    }

    const proto = ModelClass!.prototype as any
    const outputProps = proto.getOutputProperties.call(mockThis)

    expect(outputProps).toHaveLength(1)
    expect(outputProps[0].name).toBe('outputData')
    expect(outputProps[0].children).toBeDefined()
    expect(outputProps[0].children).toHaveLength(1)
    expect(outputProps[0].children[0].name).toBe('user')
    expect(outputProps[0].children[0].children).toBeDefined()
    expect(outputProps[0].children[0].children).toHaveLength(2)
  })

  it('应该有一个输入端口', () => {
    const dataNodes = nodeRegistry.getNodesByCategory('data')
    const deserializeNode = dataNodes.find(
      (node) => node.type === 'deserialize-node',
    )
    const ModelClass = deserializeNode?.model

    const mockThis = {
      x: 100,
      y: 100,
      width: 360,
      id: 'test-deserialize-node',
      _ports: [],
    }

    const proto = ModelClass!.prototype as any
    const anchors = proto.getDefaultAnchor.call(mockThis)

    const inputPorts = anchors.filter((a: any) => a.type === 'input')
    expect(inputPorts).toHaveLength(1)
    expect(inputPorts[0].id).toBe('test-deserialize-node_input')
  })

  it('应该有一个输出端口', () => {
    const dataNodes = nodeRegistry.getNodesByCategory('data')
    const deserializeNode = dataNodes.find(
      (node) => node.type === 'deserialize-node',
    )
    const ModelClass = deserializeNode?.model

    const mockThis = {
      x: 100,
      y: 100,
      width: 360,
      id: 'test-deserialize-node',
      _ports: [],
    }

    const proto = ModelClass!.prototype as any
    const anchors = proto.getDefaultAnchor.call(mockThis)

    const outputPorts = anchors.filter((a: any) => a.type === 'output')
    expect(outputPorts).toHaveLength(1)
    expect(outputPorts[0].id).toBe('test-deserialize-node_output')
  })

  it('应该正确注册反序列化节点到 LogicFlow', () => {
    const mockLf = {
      register: vi.fn(),
    }

    nodeRegistry.registerToLogicFlow({ lf: mockLf as any })

    const dataNodes = nodeRegistry.getNodesByCategory('data')
    const deserializeNode = dataNodes.find(
      (node) => node.type === 'deserialize-node',
    )

    expect(mockLf.register).toHaveBeenCalledWith({
      type: deserializeNode?.type,
      view: deserializeNode?.view,
      model: deserializeNode?.model,
    })
  })
})
