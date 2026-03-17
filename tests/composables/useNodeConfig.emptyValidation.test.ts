import { describe, it, expect } from 'vitest'
import { ref, nextTick } from 'vue'
import { useNodeConfig } from '@/composables/useNodeConfig'
import { findEmptyNames, hasEmptyKeys } from '@/utils/validationUtils'
import { DataType, type InputVariable } from '@/types/model/node'

const findEmptyVariableIds = findEmptyNames
const findEmptyKeys = hasEmptyKeys

describe('findEmptyVariableIds', () => {
  describe('空数组场景', () => {
    it('应返回空数组当变量列表为空', () => {
      const result = findEmptyVariableIds([])
      expect(result).toEqual([])
    })
  })

  describe('单层变量场景', () => {
    it('应返回所有空名称变量的ID', () => {
      const variables: InputVariable[] = [
        { id: '1', name: '', type: DataType.STRING },
        { id: '2', name: 'validName', type: DataType.STRING },
        { id: '3', name: '   ', type: DataType.STRING },
      ]

      const result = findEmptyVariableIds(variables)

      expect(result).toEqual(['1', '3'])
    })

    it('应返回空数组当所有变量都有有效名称', () => {
      const variables: InputVariable[] = [
        { id: '1', name: 'name1', type: DataType.STRING },
        { id: '2', name: 'name2', type: DataType.NUMBER },
        { id: '3', name: 'name3', type: DataType.BOOLEAN },
      ]

      const result = findEmptyVariableIds(variables)

      expect(result).toEqual([])
    })

    it('应正确处理仅包含空白字符的名称', () => {
      const variables: InputVariable[] = [
        { id: '1', name: '\t', type: DataType.STRING },
        { id: '2', name: '\n', type: DataType.STRING },
        { id: '3', name: '\r', type: DataType.STRING },
      ]

      const result = findEmptyVariableIds(variables)

      expect(result).toEqual(['1', '2', '3'])
    })

    it('应正确处理null和undefined名称', () => {
      const variables: InputVariable[] = [
        { id: '1', name: null as any, type: DataType.STRING },
        { id: '2', name: undefined as any, type: DataType.STRING },
      ]

      const result = findEmptyVariableIds(variables)

      expect(result).toEqual(['1', '2'])
    })
  })

  describe('嵌套变量场景', () => {
    it('应递归检测子变量的空名称', () => {
      const variables: InputVariable[] = [
        {
          id: '1',
          name: 'parent1',
          type: DataType.OBJECT,
          children: [
            { id: '1-1', name: '', type: DataType.STRING },
            { id: '1-2', name: 'validChild', type: DataType.STRING },
          ],
        },
        {
          id: '2',
          name: 'parent2',
          type: DataType.OBJECT,
          children: [{ id: '2-1', name: '   ', type: DataType.STRING }],
        },
      ]

      const result = findEmptyVariableIds(variables)

      expect(result).toEqual(['1-1', '2-1'])
    })

    it('应处理多层嵌套的变量', () => {
      const variables: InputVariable[] = [
        {
          id: '1',
          name: 'level1',
          type: DataType.OBJECT,
          children: [
            {
              id: '1-1',
              name: 'level2',
              type: DataType.OBJECT,
              children: [
                { id: '1-1-1', name: '', type: DataType.STRING },
                { id: '1-1-2', name: 'validDeep', type: DataType.STRING },
              ],
            },
          ],
        },
      ]

      const result = findEmptyVariableIds(variables)

      expect(result).toEqual(['1-1-1'])
    })

    it('应同时检测父变量和子变量的空名称', () => {
      const variables: InputVariable[] = [
        {
          id: '1',
          name: '',
          type: DataType.OBJECT,
          children: [{ id: '1-1', name: '', type: DataType.STRING }],
        },
      ]

      const result = findEmptyVariableIds(variables)

      expect(result).toEqual(['1', '1-1'])
    })

    it('应处理空children数组', () => {
      const variables: InputVariable[] = [
        {
          id: '1',
          name: 'parent',
          type: DataType.OBJECT,
          children: [],
        },
      ]

      const result = findEmptyVariableIds(variables)

      expect(result).toEqual([])
    })
  })
})

describe('findEmptyKeys', () => {
  describe('空数组场景', () => {
    it('应返回false当数组为空', () => {
      const result = findEmptyKeys([])
      expect(result).toBe(false)
    })
  })

  describe('单层参数场景', () => {
    it('应返回true当存在空key', () => {
      const items = [{ key: '' }, { key: 'validKey' }]

      const result = findEmptyKeys(items)

      expect(result).toBe(true)
    })

    it('应返回true当存在仅包含空白字符的key', () => {
      const items = [{ key: '   ' }, { key: 'validKey' }]

      const result = findEmptyKeys(items)

      expect(result).toBe(true)
    })

    it('应返回false当所有key都有效', () => {
      const items = [{ key: 'key1' }, { key: 'key2' }, { key: 'key3' }]

      const result = findEmptyKeys(items)

      expect(result).toBe(false)
    })

    it('应正确处理制表符和换行符', () => {
      const items = [{ key: '\t' }, { key: '\n' }]

      expect(findEmptyKeys(items)).toBe(true)
    })

    it('应正确处理null和undefined key', () => {
      expect(findEmptyKeys([{ key: null as any }])).toBe(true)
      expect(findEmptyKeys([{ key: undefined as any }])).toBe(true)
    })
  })

  describe('边界情况', () => {
    it('应返回true当第一个元素为空', () => {
      const items = [{ key: '' }, { key: 'valid' }]

      const result = findEmptyKeys(items)

      expect(result).toBe(true)
    })

    it('应返回true当最后一个元素为空', () => {
      const items = [{ key: 'valid' }, { key: '' }]

      const result = findEmptyKeys(items)

      expect(result).toBe(true)
    })

    it('应返回true当中间元素为空', () => {
      const items = [{ key: 'valid1' }, { key: '' }, { key: 'valid2' }]

      const result = findEmptyKeys(items)

      expect(result).toBe(true)
    })
  })
})

describe('useNodeConfig 空值检测计算属性', () => {
  const createMockLf = () => ({
    getGraphData: () => ({ edges: [], nodes: [] }),
    getNodeModelById: () => ({ anchors: [] }),
    getNodeOutgoingEdge: () => [],
    updateText: () => {},
    setProperties: () => {},
    deleteEdge: () => {},
  })

  describe('hasEmptyInputVariableNames', () => {
    it('应返回true当输入变量存在空名称', async () => {
      const node = ref({
        id: 'test-node',
        type: 'start-node',
        text: '测试节点',
        properties: {
          inputVariables: [{ id: '1', name: '', type: DataType.STRING }],
        },
      })

      const { hasEmptyInputVariableNames } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyInputVariableNames.value).toBe(true)
    })

    it('应返回false当所有输入变量名称有效', async () => {
      const node = ref({
        id: 'test-node',
        type: 'start-node',
        text: '测试节点',
        properties: {
          inputVariables: [
            { id: '1', name: 'validName', type: DataType.STRING },
          ],
        },
      })

      const { hasEmptyInputVariableNames } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyInputVariableNames.value).toBe(false)
    })

    it('应返回false当inputVariables为空数组', async () => {
      const node = ref({
        id: 'test-node',
        type: 'start-node',
        text: '测试节点',
        properties: {
          inputVariables: [],
        },
      })

      const { hasEmptyInputVariableNames } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyInputVariableNames.value).toBe(false)
    })
  })

  describe('hasEmptyOutputVariableNames', () => {
    it('应返回true当输出变量存在空名称', async () => {
      const node = ref({
        id: 'test-node',
        type: 'end-node',
        text: '测试节点',
        properties: {
          outputVariables: [{ id: '1', name: '   ', type: DataType.STRING }],
        },
      })

      const { hasEmptyOutputVariableNames } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyOutputVariableNames.value).toBe(true)
    })

    it('应返回false当所有输出变量名称有效', async () => {
      const node = ref({
        id: 'test-node',
        type: 'end-node',
        text: '测试节点',
        properties: {
          outputVariables: [
            { id: '1', name: 'output1', type: DataType.STRING },
          ],
        },
      })

      const { hasEmptyOutputVariableNames } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyOutputVariableNames.value).toBe(false)
    })
  })

  describe('hasEmptyAuthParamKeys', () => {
    it('应返回true当鉴权参数存在空key', async () => {
      const node = ref({
        id: 'test-node',
        type: 'http-node',
        text: 'HTTP请求',
        properties: {
          authParams: [{ id: '1', key: '', location: 'header' as const }],
        },
      })

      const { hasEmptyAuthParamKeys } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyAuthParamKeys.value).toBe(true)
    })

    it('应返回false当鉴权参数key都有效', async () => {
      const node = ref({
        id: 'test-node',
        type: 'http-node',
        text: 'HTTP请求',
        properties: {
          authParams: [
            { id: '1', key: 'Authorization', location: 'header' as const },
          ],
        },
      })

      const { hasEmptyAuthParamKeys } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyAuthParamKeys.value).toBe(false)
    })

    it('应返回false当authParams为空数组', async () => {
      const node = ref({
        id: 'test-node',
        type: 'http-node',
        text: 'HTTP请求',
        properties: {
          authParams: [],
        },
      })

      const { hasEmptyAuthParamKeys } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyAuthParamKeys.value).toBe(false)
    })

    it('应返回false当authParams未定义', async () => {
      const node = ref({
        id: 'test-node',
        type: 'http-node',
        text: 'HTTP请求',
        properties: {},
      })

      const { hasEmptyAuthParamKeys } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyAuthParamKeys.value).toBe(false)
    })
  })

  describe('hasEmptyHeaderParamKeys', () => {
    it('应返回true当Header参数存在空key', async () => {
      const node = ref({
        id: 'test-node',
        type: 'http-node',
        text: 'HTTP请求',
        properties: {
          headerParams: [{ id: '1', key: '' }],
        },
      })

      const { hasEmptyHeaderParamKeys } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyHeaderParamKeys.value).toBe(true)
    })

    it('应返回false当Header参数key都有效', async () => {
      const node = ref({
        id: 'test-node',
        type: 'http-node',
        text: 'HTTP请求',
        properties: {
          headerParams: [{ id: '1', key: 'Content-Type' }],
        },
      })

      const { hasEmptyHeaderParamKeys } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyHeaderParamKeys.value).toBe(false)
    })
  })

  describe('hasEmptyBodyParamKeys', () => {
    it('应返回true当Body参数存在空key', async () => {
      const node = ref({
        id: 'test-node',
        type: 'http-node',
        text: 'HTTP请求',
        properties: {
          bodyParams: [{ id: '1', key: '   ' }],
        },
      })

      const { hasEmptyBodyParamKeys } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyBodyParamKeys.value).toBe(true)
    })

    it('应返回false当Body参数key都有效', async () => {
      const node = ref({
        id: 'test-node',
        type: 'http-node',
        text: 'HTTP请求',
        properties: {
          bodyParams: [{ id: '1', key: 'data' }],
        },
      })

      const { hasEmptyBodyParamKeys } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyBodyParamKeys.value).toBe(false)
    })
  })

  describe('hasEmptyVariableNames', () => {
    it('应返回true当输入变量存在空名称', async () => {
      const node = ref({
        id: 'test-node',
        type: 'start-node',
        text: '测试节点',
        properties: {
          inputVariables: [{ id: '1', name: '', type: DataType.STRING }],
          outputVariables: [],
        },
      })

      const { hasEmptyVariableNames } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyVariableNames.value).toBe(true)
    })

    it('应返回true当输出变量存在空名称', async () => {
      const node = ref({
        id: 'test-node',
        type: 'end-node',
        text: '测试节点',
        properties: {
          inputVariables: [],
          outputVariables: [{ id: '1', name: '', type: DataType.STRING }],
        },
      })

      const { hasEmptyVariableNames } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyVariableNames.value).toBe(true)
    })

    it('应返回false当所有变量名称有效', async () => {
      const node = ref({
        id: 'test-node',
        type: 'start-node',
        text: '测试节点',
        properties: {
          inputVariables: [{ id: '1', name: 'input', type: DataType.STRING }],
          outputVariables: [{ id: '2', name: 'output', type: DataType.STRING }],
        },
      })

      const { hasEmptyVariableNames } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyVariableNames.value).toBe(false)
    })
  })

  describe('hasEmptyHttpParamKeys', () => {
    it('应返回true当鉴权参数存在空key', async () => {
      const node = ref({
        id: 'test-node',
        type: 'http-node',
        text: 'HTTP请求',
        properties: {
          authParams: [{ id: '1', key: '', location: 'header' as const }],
          headerParams: [],
          bodyParams: [],
        },
      })

      const { hasEmptyHttpParamKeys } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyHttpParamKeys.value).toBe(true)
    })

    it('应返回true当Header参数存在空key', async () => {
      const node = ref({
        id: 'test-node',
        type: 'http-node',
        text: 'HTTP请求',
        properties: {
          authParams: [],
          headerParams: [{ id: '1', key: '' }],
          bodyParams: [],
        },
      })

      const { hasEmptyHttpParamKeys } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyHttpParamKeys.value).toBe(true)
    })

    it('应返回true当Body参数存在空key', async () => {
      const node = ref({
        id: 'test-node',
        type: 'http-node',
        text: 'HTTP请求',
        properties: {
          authParams: [],
          headerParams: [],
          bodyParams: [{ id: '1', key: '' }],
        },
      })

      const { hasEmptyHttpParamKeys } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyHttpParamKeys.value).toBe(true)
    })

    it('应返回false当所有HTTP参数key有效', async () => {
      const node = ref({
        id: 'test-node',
        type: 'http-node',
        text: 'HTTP请求',
        properties: {
          authParams: [{ id: '1', key: 'auth', location: 'header' as const }],
          headerParams: [{ id: '2', key: 'header' }],
          bodyParams: [{ id: '3', key: 'body' }],
        },
      })

      const { hasEmptyHttpParamKeys } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyHttpParamKeys.value).toBe(false)
    })

    it('应返回false当所有HTTP参数数组为空', async () => {
      const node = ref({
        id: 'test-node',
        type: 'http-node',
        text: 'HTTP请求',
        properties: {
          authParams: [],
          headerParams: [],
          bodyParams: [],
        },
      })

      const { hasEmptyHttpParamKeys } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyHttpParamKeys.value).toBe(false)
    })
  })
})

describe('提交按钮禁用逻辑', () => {
  const createMockLf = () => ({
    getGraphData: () => ({ edges: [], nodes: [] }),
    getNodeModelById: () => ({ anchors: [] }),
    getNodeOutgoingEdge: () => [],
    updateText: () => {},
    setProperties: () => {},
    deleteEdge: () => {},
  })

  describe('开始节点', () => {
    it('应禁用提交当输入变量存在空名称', async () => {
      const node = ref({
        id: 'test-node',
        type: 'start-node',
        text: '开始节点',
        properties: {
          inputVariables: [{ id: '1', name: '', type: DataType.STRING }],
        },
      })

      const { hasEmptyVariableNames, hasEmptyInputVariableNames } =
        useNodeConfig({
          node,
          lf: ref(createMockLf()),
        })

      await nextTick()

      const shouldDisable =
        hasEmptyVariableNames.value || hasEmptyInputVariableNames.value

      expect(shouldDisable).toBe(true)
    })

    it('应允许提交当所有输入变量名称有效', async () => {
      const node = ref({
        id: 'test-node',
        type: 'start-node',
        text: '开始节点',
        properties: {
          inputVariables: [
            { id: '1', name: 'validName', type: DataType.STRING },
          ],
        },
      })

      const { hasEmptyVariableNames, hasEmptyInputVariableNames } =
        useNodeConfig({
          node,
          lf: ref(createMockLf()),
        })

      await nextTick()

      const shouldDisable =
        hasEmptyVariableNames.value || hasEmptyInputVariableNames.value

      expect(shouldDisable).toBe(false)
    })
  })

  describe('结束节点', () => {
    it('应禁用提交当输出变量存在空名称', async () => {
      const node = ref({
        id: 'test-node',
        type: 'end-node',
        text: '结束节点',
        properties: {
          outputVariables: [{ id: '1', name: '   ', type: DataType.STRING }],
        },
      })

      const { hasEmptyVariableNames, hasEmptyOutputVariableNames } =
        useNodeConfig({
          node,
          lf: ref(createMockLf()),
        })

      await nextTick()

      const shouldDisable =
        hasEmptyVariableNames.value || hasEmptyOutputVariableNames.value

      expect(shouldDisable).toBe(true)
    })

    it('应允许提交当所有输出变量名称有效', async () => {
      const node = ref({
        id: 'test-node',
        type: 'end-node',
        text: '结束节点',
        properties: {
          outputVariables: [
            { id: '1', name: 'outputVar', type: DataType.STRING },
          ],
        },
      })

      const { hasEmptyVariableNames, hasEmptyOutputVariableNames } =
        useNodeConfig({
          node,
          lf: ref(createMockLf()),
        })

      await nextTick()

      const shouldDisable =
        hasEmptyVariableNames.value || hasEmptyOutputVariableNames.value

      expect(shouldDisable).toBe(false)
    })
  })

  describe('HTTP请求节点', () => {
    it('应禁用提交当HTTP参数存在空key', async () => {
      const node = ref({
        id: 'test-node',
        type: 'http-node',
        text: 'HTTP请求',
        properties: {
          authParams: [{ id: '1', key: '', location: 'header' as const }],
          headerParams: [],
          bodyParams: [],
        },
      })

      const { hasEmptyHttpParamKeys } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyHttpParamKeys.value).toBe(true)
    })

    it('应允许提交当所有HTTP参数key有效', async () => {
      const node = ref({
        id: 'test-node',
        type: 'http-node',
        text: 'HTTP请求',
        properties: {
          authParams: [
            { id: '1', key: 'Authorization', location: 'header' as const },
          ],
          headerParams: [{ id: '2', key: 'Content-Type' }],
          bodyParams: [{ id: '3', key: 'data' }],
        },
      })

      const { hasEmptyHttpParamKeys } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyHttpParamKeys.value).toBe(false)
    })

    it('应禁用提交当任一HTTP参数类型存在空key', async () => {
      const node = ref({
        id: 'test-node',
        type: 'http-node',
        text: 'HTTP请求',
        properties: {
          authParams: [{ id: '1', key: 'valid', location: 'header' as const }],
          headerParams: [{ id: '2', key: '' }],
          bodyParams: [{ id: '3', key: 'valid' }],
        },
      })

      const { hasEmptyHttpParamKeys } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyHttpParamKeys.value).toBe(true)
    })
  })

  describe('综合场景', () => {
    it('应正确计算组合条件：变量和HTTP参数都有空值', async () => {
      const node = ref({
        id: 'test-node',
        type: 'http-node',
        text: 'HTTP请求',
        properties: {
          inputVariables: [{ id: '1', name: '', type: DataType.STRING }],
          authParams: [{ id: '2', key: '', location: 'header' as const }],
        },
      })

      const { hasEmptyVariableNames, hasEmptyHttpParamKeys } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyVariableNames.value).toBe(true)
      expect(hasEmptyHttpParamKeys.value).toBe(true)
    })

    it('应正确计算组合条件：只有变量有空值', async () => {
      const node = ref({
        id: 'test-node',
        type: 'http-node',
        text: 'HTTP请求',
        properties: {
          inputVariables: [{ id: '1', name: '', type: DataType.STRING }],
          authParams: [{ id: '2', key: 'valid', location: 'header' as const }],
        },
      })

      const { hasEmptyVariableNames, hasEmptyHttpParamKeys } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyVariableNames.value).toBe(true)
      expect(hasEmptyHttpParamKeys.value).toBe(false)
    })

    it('应正确计算组合条件：只有HTTP参数有空值', async () => {
      const node = ref({
        id: 'test-node',
        type: 'http-node',
        text: 'HTTP请求',
        properties: {
          inputVariables: [{ id: '1', name: 'valid', type: DataType.STRING }],
          authParams: [{ id: '2', key: '', location: 'header' as const }],
        },
      })

      const { hasEmptyVariableNames, hasEmptyHttpParamKeys } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyVariableNames.value).toBe(false)
      expect(hasEmptyHttpParamKeys.value).toBe(true)
    })

    it('应正确计算组合条件：所有值都有效', async () => {
      const node = ref({
        id: 'test-node',
        type: 'http-node',
        text: 'HTTP请求',
        properties: {
          inputVariables: [
            { id: '1', name: 'validInput', type: DataType.STRING },
          ],
          outputVariables: [
            { id: '2', name: 'validOutput', type: DataType.STRING },
          ],
          authParams: [
            { id: '3', key: 'validKey', location: 'header' as const },
          ],
          headerParams: [{ id: '4', key: 'validHeader' }],
          bodyParams: [{ id: '5', key: 'validBody' }],
        },
      })

      const { hasEmptyVariableNames, hasEmptyHttpParamKeys } = useNodeConfig({
        node,
        lf: ref(createMockLf()),
      })

      await nextTick()

      expect(hasEmptyVariableNames.value).toBe(false)
      expect(hasEmptyHttpParamKeys.value).toBe(false)
    })
  })
})
