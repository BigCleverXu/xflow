import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ref, nextTick } from 'vue'
import { setActivePinia, createPinia } from 'pinia'
import {
  useUpstreamNodes,
  buildCascaderOptions,
} from '@/composables/useUpstreamNodes'
import { useFlowStore } from '@/stores/flow'
import { DataType } from '@/types/model/node'

describe('useUpstreamNodes - 动态更新', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('应该响应图数据变化并更新上游节点列表', async () => {
    const flowStore = useFlowStore()

    let currentEdges: any[] = []
    const mockLf = ref({
      getGraphData: () => ({
        nodes: [
          {
            id: 'node-1',
            type: 'http-node',
            text: 'HTTP请求',
            x: 100,
            y: 100,
            properties: { outputDataType: DataType.OBJECT },
          },
          {
            id: 'node-2',
            type: 'function',
            text: '函数节点',
            x: 200,
            y: 200,
            properties: { outputDataType: DataType.STRING },
          },
        ],
        edges: currentEdges,
      }),
    })

    const nodeId = ref('node-2')
    const { upstreamNodes } = useUpstreamNodes(mockLf, nodeId)

    expect(upstreamNodes.value).toHaveLength(0)

    currentEdges = [
      { id: 'edge-1', sourceNodeId: 'node-1', targetNodeId: 'node-2' },
    ]

    flowStore.graphData = {
      nodes: [
        {
          id: 'node-1',
          type: 'http-node',
          text: 'HTTP请求',
          x: 100,
          y: 100,
          properties: { outputDataType: DataType.OBJECT },
        },
        {
          id: 'node-2',
          type: 'function',
          text: '函数节点',
          x: 200,
          y: 200,
          properties: { outputDataType: DataType.STRING },
        },
      ],
      edges: currentEdges,
    }

    await nextTick()

    expect(upstreamNodes.value).toHaveLength(1)
    expect(upstreamNodes.value[0].id).toBe('node-1')
    expect(upstreamNodes.value[0].label).toBe('HTTP请求')
  })

  it('节点连接后上游节点列表应该自动更新', async () => {
    const flowStore = useFlowStore()

    let currentEdges: any[] = []
    const currentNodes: any[] = [
      {
        id: 'start-node',
        type: 'start-node',
        text: '开始',
        x: 100,
        y: 100,
        properties: { inputVariables: [] },
      },
      {
        id: 'node-1',
        type: 'http-node',
        text: 'HTTP请求',
        x: 200,
        y: 200,
        properties: { outputDataType: DataType.OBJECT },
      },
      {
        id: 'node-2',
        type: 'function',
        text: '函数节点',
        x: 300,
        y: 300,
        properties: {},
      },
    ]

    const mockLf = ref({
      getGraphData: () => ({
        nodes: currentNodes,
        edges: currentEdges,
      }),
    })

    const nodeId = ref('node-2')
    const { upstreamNodes } = useUpstreamNodes(mockLf, nodeId)

    expect(upstreamNodes.value).toHaveLength(0)

    currentEdges = [
      { id: 'edge-1', sourceNodeId: 'node-1', targetNodeId: 'node-2' },
    ]

    flowStore.graphData = {
      nodes: currentNodes,
      edges: currentEdges,
    }

    await nextTick()

    expect(upstreamNodes.value).toHaveLength(1)
    expect(upstreamNodes.value[0].id).toBe('node-1')
  })

  it('节点断开连接后上游节点列表应该自动清空', async () => {
    const flowStore = useFlowStore()

    let currentEdges: any[] = [
      { id: 'edge-1', sourceNodeId: 'node-1', targetNodeId: 'node-2' },
    ]
    const currentNodes: any[] = [
      {
        id: 'node-1',
        type: 'http-node',
        text: 'HTTP请求',
        x: 100,
        y: 100,
        properties: { outputDataType: DataType.OBJECT },
      },
      {
        id: 'node-2',
        type: 'function',
        text: '函数节点',
        x: 200,
        y: 200,
        properties: {},
      },
    ]

    const mockLf = ref({
      getGraphData: () => ({
        nodes: currentNodes,
        edges: currentEdges,
      }),
    })

    const nodeId = ref('node-2')
    const { upstreamNodes } = useUpstreamNodes(mockLf, nodeId)

    await nextTick()

    expect(upstreamNodes.value).toHaveLength(1)

    currentEdges = []

    flowStore.graphData = {
      nodes: currentNodes,
      edges: currentEdges,
    }

    await nextTick()

    expect(upstreamNodes.value).toHaveLength(0)
  })

  it('应该正确处理多级上游节点连接', async () => {
    const flowStore = useFlowStore()

    let currentEdges: any[] = [
      { id: 'edge-1', sourceNodeId: 'start-node', targetNodeId: 'node-1' },
      { id: 'edge-2', sourceNodeId: 'node-1', targetNodeId: 'node-2' },
    ]
    const currentNodes: any[] = [
      {
        id: 'start-node',
        type: 'start-node',
        text: '开始',
        x: 100,
        y: 100,
        properties: { inputVariables: [] },
      },
      {
        id: 'node-1',
        type: 'http-node',
        text: 'HTTP请求',
        x: 200,
        y: 200,
        properties: { outputDataType: DataType.OBJECT },
      },
      {
        id: 'node-2',
        type: 'function',
        text: '函数节点',
        x: 300,
        y: 300,
        properties: { outputDataType: DataType.STRING },
      },
      {
        id: 'node-3',
        type: 'end-node',
        text: '结束',
        x: 400,
        y: 400,
        properties: {},
      },
    ]

    const mockLf = ref({
      getGraphData: () => ({
        nodes: currentNodes,
        edges: currentEdges,
      }),
    })

    const nodeId = ref('node-3')
    const { upstreamNodes } = useUpstreamNodes(mockLf, nodeId)

    await nextTick()

    expect(upstreamNodes.value).toHaveLength(0)

    currentEdges = [
      { id: 'edge-1', sourceNodeId: 'start-node', targetNodeId: 'node-1' },
      { id: 'edge-2', sourceNodeId: 'node-1', targetNodeId: 'node-2' },
      { id: 'edge-3', sourceNodeId: 'node-2', targetNodeId: 'node-3' },
    ]

    flowStore.graphData = {
      nodes: currentNodes,
      edges: currentEdges,
    }

    await nextTick()

    expect(upstreamNodes.value).toHaveLength(3)
    expect(upstreamNodes.value[0].id).toBe('node-2')
    expect(upstreamNodes.value[0].distance).toBe(1)
    expect(upstreamNodes.value[1].id).toBe('node-1')
    expect(upstreamNodes.value[1].distance).toBe(2)
    expect(upstreamNodes.value[2].id).toBe('start-node')
    expect(upstreamNodes.value[2].distance).toBe(3)
  })

  it('应该正确处理开始节点的输入变量', async () => {
    const flowStore = useFlowStore()

    const mockLf = ref({
      getGraphData: () => ({
        nodes: [
          {
            id: 'start-node',
            type: 'start-node',
            text: '开始',
            x: 100,
            y: 100,
            properties: {
              inputVariables: [
                {
                  id: 'var-1',
                  name: 'username',
                  type: DataType.STRING,
                  required: true,
                },
                {
                  id: 'var-2',
                  name: 'age',
                  type: DataType.NUMBER,
                  required: false,
                },
              ],
            },
          },
          {
            id: 'node-1',
            type: 'function',
            text: '函数节点',
            x: 200,
            y: 200,
            properties: {},
          },
        ],
        edges: [
          { id: 'edge-1', sourceNodeId: 'start-node', targetNodeId: 'node-1' },
        ],
      }),
    })

    const nodeId = ref('node-1')
    const { upstreamNodes } = useUpstreamNodes(mockLf, nodeId)

    await nextTick()

    expect(upstreamNodes.value).toHaveLength(1)
    expect(upstreamNodes.value[0].id).toBe('start-node')
    expect(upstreamNodes.value[0].outputType).toBe(DataType.OBJECT)
    expect(upstreamNodes.value[0].outputProperties).toHaveLength(2)
    expect(upstreamNodes.value[0].outputProperties![0].name).toBe('username')
    expect(upstreamNodes.value[0].outputProperties![1].name).toBe('age')
  })

  it('应该正确构建级联选择器选项', async () => {
    const flowStore = useFlowStore()

    const mockLf = ref({
      getGraphData: () => ({
        nodes: [
          {
            id: 'start-node',
            type: 'start-node',
            text: '开始',
            x: 100,
            y: 100,
            properties: {
              inputVariables: [
                {
                  id: 'var-1',
                  name: 'user',
                  type: DataType.OBJECT,
                  required: true,
                  children: [
                    {
                      id: 'var-2',
                      name: 'name',
                      type: DataType.STRING,
                      required: true,
                    },
                    {
                      id: 'var-3',
                      name: 'age',
                      type: DataType.NUMBER,
                      required: false,
                    },
                  ],
                },
              ],
            },
          },
          {
            id: 'node-1',
            type: 'function',
            text: '函数节点',
            x: 200,
            y: 200,
            properties: {},
          },
        ],
        edges: [
          { id: 'edge-1', sourceNodeId: 'start-node', targetNodeId: 'node-1' },
        ],
      }),
    })

    const nodeId = ref('node-1')
    const { upstreamNodes } = useUpstreamNodes(mockLf, nodeId)

    await nextTick()

    const options = buildCascaderOptions(upstreamNodes.value)

    expect(options).toHaveLength(1)
    expect(options[0].value).toBe('start-node')
    expect(options[0].label).toBe('开始')
    expect(options[0].children).toBeDefined()
    expect(options[0].children!.length).toBeGreaterThanOrEqual(1)

    const userOption = options[0].children!.find((opt) => opt.value === 'user')
    expect(userOption).toBeDefined()
    expect(userOption!.children).toHaveLength(3)
    expect(userOption!.children![0].value).toBe('')
    expect(userOption!.children![0].label).toBe('(对象本身)')
    expect(userOption!.children![1].value).toBe('user.name')
    expect(userOption!.children![2].value).toBe('user.age')
  })
})
