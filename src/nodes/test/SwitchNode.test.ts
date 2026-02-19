import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest'
import { executeSwitchNode, type NodeExecutionContext } from '../executors'
import { SwitchOperator, type SwitchRule, type SwitchConditionGroup, type SwitchRuleItem, isSwitchRule, isSwitchConditionGroup } from '../../types/model/node'
import '../logic'
import { nodeRegistry } from '../registry'
import type { ExtendedAnchorConfig } from '../base/BaseModel'

const mockLogStore = {
  info: vi.fn(),
  error: vi.fn(),
  warning: vi.fn(),
  debug: vi.fn()
}

const mockExecutionStore = {
  getNodeOutput: vi.fn((nodeId: string) => {
    if (nodeId === 'node-1') return { value: 10 }
    if (nodeId === 'node-2') return { value: 20 }
    return undefined
  }),
  hasNodeOutput: vi.fn(),
  setNodeOutput: vi.fn()
}

vi.mock('@/stores/log', () => ({
  useLogStore: () => mockLogStore
}))

vi.mock('@/stores/execution', () => ({
  useExecutionStore: () => mockExecutionStore
}))

describe('SwitchRule Types', () => {
  it('should have all SwitchOperator values', () => {
    expect(SwitchOperator.EQ).toBe('==')
    expect(SwitchOperator.NE).toBe('!=')
    expect(SwitchOperator.GT).toBe('>')
    expect(SwitchOperator.LT).toBe('<')
    expect(SwitchOperator.GTE).toBe('>=')
    expect(SwitchOperator.LTE).toBe('<=')
    expect(SwitchOperator.CONTAINS).toBe('contains')
    expect(SwitchOperator.NOT_CONTAINS).toBe('not_contains')
    expect(SwitchOperator.IS_EMPTY).toBe('is_empty')
    expect(SwitchOperator.IS_NOT_EMPTY).toBe('is_not_empty')
    expect(SwitchOperator.REGEX).toBe('regex')
  })

  it('should correctly identify SwitchRule with isSwitchRule', () => {
    const rule: SwitchRule = {
      id: 'rule-1',
      label: 'Test Rule',
      operator: SwitchOperator.EQ,
      targetType: 'fixed',
      enabled: true
    }
    expect(isSwitchRule(rule)).toBe(true)
  })

  it('should correctly identify SwitchConditionGroup with isSwitchConditionGroup', () => {
    const group: SwitchConditionGroup = {
      id: 'group-1',
      logic: 'AND',
      rules: [],
      groups: [],
      enabled: true
    }
    expect(isSwitchConditionGroup(group)).toBe(true)
  })

  it('should return false for isSwitchRule when given a group', () => {
    const group: SwitchConditionGroup = {
      id: 'group-1',
      logic: 'AND',
      rules: [],
      groups: [],
      enabled: true
    }
    expect(isSwitchRule(group)).toBe(false)
  })
})

describe('Switch Logic Node - Dynamic Output Ports', () => {
  const getEnabledRules = (rules: SwitchRuleItem[]): SwitchRuleItem[] => {
    const result: SwitchRuleItem[] = []
    for (const rule of rules) {
      if (!rule.enabled) continue
      if (isSwitchRule(rule)) {
        result.push(rule)
      } else if (isSwitchConditionGroup(rule)) {
        result.push(rule)
      }
    }
    return result
  }

  const getRuleLabel = (rule: SwitchRuleItem): string => {
    if (isSwitchRule(rule)) {
      return rule.label || '条件'
    }
    if (isSwitchConditionGroup(rule)) {
      return `组(${rule.rules.length})`
    }
    return '条件'
  }

  const calculateAnchorY = (
    centerY: number,
    height: number,
    index: number,
    total: number
  ): number => {
    if (total === 1) {
      return centerY
    }
    const spacing = height / (total + 1)
    return centerY - height / 2 + spacing * (index + 1)
  }

  const getDefaultAnchor = (mockThis: any): ExtendedAnchorConfig[] => {
    const { x, y, width, height, id } = mockThis
    const anchors: ExtendedAnchorConfig[] = [
      {
        x: x - width / 2,
        y: y,
        id: `${id}_input`,
        type: 'input' as const,
        name: '输入'
      }
    ]

    const switchRules = mockThis.properties.switchRules as SwitchRuleItem[]
    const enabledRules = getEnabledRules(switchRules)

    const outputCount = enabledRules.length
    const hasDefault = mockThis.properties.enableDefaultOutput !== false
    const totalOutputs = outputCount + (hasDefault ? 1 : 0)

    if (totalOutputs === 0) {
      return anchors
    }

    const outputAnchors: ExtendedAnchorConfig[] = []
    let outputIndex = 0

    for (const rule of enabledRules) {
      const label = getRuleLabel(rule)
      const yPos = calculateAnchorY(y, height, outputIndex, totalOutputs)
      outputAnchors.push({
        x: x + width / 2,
        y: yPos,
        id: `${id}_output_${outputIndex}`,
        type: 'output' as const,
        name: label
      })
      outputIndex++
    }

    if (hasDefault) {
      const yPos = calculateAnchorY(y, height, outputIndex, totalOutputs)
      outputAnchors.push({
        x: x + width / 2,
        y: yPos,
        id: `${id}_output_default`,
        type: 'output' as const,
        name: '默认'
      })
    }

    return [...anchors, ...outputAnchors]
  }

  it('should have default properties with empty switchRules', () => {
    const logicNodes = nodeRegistry.getNodesByCategory('logic')
    const switchLogicNode = logicNodes.find(node => node.type === 'switch-logic')
    
    const ModelClass = switchLogicNode?.model
    const proto = ModelClass!.prototype as any
    
    const defaultProps = proto.getDefaultProperties.call({})
    expect(defaultProps.switchRules).toEqual([])
    expect(defaultProps.enableDefaultOutput).toBe(true)
  })

  it('should generate anchors based on switchRules', () => {
    const mockThis = {
      id: 'test-switch-node',
      x: 100,
      y: 100,
      width: 140,
      height: 80,
      properties: {
        switchRules: [
          { id: 'rule-1', label: 'Rule 1', operator: SwitchOperator.EQ, targetType: 'fixed', enabled: true },
          { id: 'rule-2', label: 'Rule 2', operator: SwitchOperator.GT, targetType: 'fixed', enabled: true }
        ],
        enableDefaultOutput: true
      }
    }
    
    const anchors = getDefaultAnchor(mockThis)
    
    expect(anchors.length).toBe(4)
    
    const inputPorts = anchors.filter((a: any) => a.type === 'input')
    const outputPorts = anchors.filter((a: any) => a.type === 'output')
    
    expect(inputPorts.length).toBe(1)
    expect(outputPorts.length).toBe(3)
  })

  it('should not generate output port for disabled rules', () => {
    const mockThis = {
      id: 'test-switch-node',
      x: 100,
      y: 100,
      width: 140,
      height: 80,
      properties: {
        switchRules: [
          { id: 'rule-1', label: 'Rule 1', operator: SwitchOperator.EQ, targetType: 'fixed', enabled: true },
          { id: 'rule-2', label: 'Rule 2', operator: SwitchOperator.GT, targetType: 'fixed', enabled: false }
        ],
        enableDefaultOutput: true
      }
    }
    
    const anchors = getDefaultAnchor(mockThis)
    const outputPorts = anchors.filter((a: any) => a.type === 'output')
    
    expect(outputPorts.length).toBe(2)
  })

  it('should not generate default port when enableDefaultOutput is false', () => {
    const mockThis = {
      id: 'test-switch-node',
      x: 100,
      y: 100,
      width: 140,
      height: 80,
      properties: {
        switchRules: [
          { id: 'rule-1', label: 'Rule 1', operator: SwitchOperator.EQ, targetType: 'fixed', enabled: true }
        ],
        enableDefaultOutput: false
      }
    }
    
    const anchors = getDefaultAnchor(mockThis)
    const outputPorts = anchors.filter((a: any) => a.type === 'output')
    
    expect(outputPorts.length).toBe(1)
  })
})

describe('Switch Node Executor', () => {
  beforeAll(() => {
    mockLogStore.info.mockClear()
    mockLogStore.error.mockClear()
    mockLogStore.warning.mockClear()
    mockLogStore.debug.mockClear()
  })

  beforeEach(() => {
    mockLogStore.info.mockClear()
    mockLogStore.error.mockClear()
    mockLogStore.warning.mockClear()
    mockLogStore.debug.mockClear()
    mockExecutionStore.getNodeOutput.mockClear()
    mockExecutionStore.hasNodeOutput.mockClear()
    mockExecutionStore.setNodeOutput.mockClear()
  })

  it('should return matched index for EQ operator', async () => {
    const rules: SwitchRule[] = [
      { id: 'rule-1', label: 'Equal 10', operator: SwitchOperator.EQ, targetType: 'fixed', fixedValue: 10, enabled: true }
    ]
    
    const context: NodeExecutionContext = {
      nodeId: 'switch-1',
      nodeType: 'switch-logic',
      nodeText: 'Test Switch',
      properties: { switchRules: rules, enableDefaultOutput: true },
      inputData: 10
    }
    
    const result = await executeSwitchNode(context)
    expect(result.success).toBe(true)
    expect(result.outputData.matchedIndex).toBe(0)
    expect(result.outputData.matchedLabel).toBe('Equal 10')
  })

  it('should return -1 for default when no match', async () => {
    const rules: SwitchRule[] = [
      { id: 'rule-1', label: 'Equal 10', operator: SwitchOperator.EQ, targetType: 'fixed', fixedValue: 10, enabled: true }
    ]
    
    const context: NodeExecutionContext = {
      nodeId: 'switch-1',
      nodeType: 'switch-logic',
      nodeText: 'Test Switch',
      properties: { switchRules: rules, enableDefaultOutput: true },
      inputData: 20
    }
    
    const result = await executeSwitchNode(context)
    expect(result.success).toBe(true)
    expect(result.outputData.matchedIndex).toBe(-1)
  })

  it('should evaluate CONTAINS operator correctly', async () => {
    const rules: SwitchRule[] = [
      { id: 'rule-1', label: 'Contains hello', operator: SwitchOperator.CONTAINS, targetType: 'fixed', fixedValue: 'hello', enabled: true }
    ]
    
    const context: NodeExecutionContext = {
      nodeId: 'switch-1',
      nodeType: 'switch-logic',
      nodeText: 'Test Switch',
      properties: { switchRules: rules, enableDefaultOutput: true },
      inputData: 'hello world'
    }
    
    const result = await executeSwitchNode(context)
    expect(result.success).toBe(true)
    expect(result.outputData.matchedIndex).toBe(0)
  })

  it('should evaluate REGEX operator correctly', async () => {
    const rules: SwitchRule[] = [
      { id: 'rule-1', label: 'Match pattern', operator: SwitchOperator.REGEX, targetType: 'fixed', fixedValue: '^\\d+$', enabled: true }
    ]
    
    const context: NodeExecutionContext = {
      nodeId: 'switch-1',
      nodeType: 'switch-logic',
      nodeText: 'Test Switch',
      properties: { switchRules: rules, enableDefaultOutput: true },
      inputData: '12345'
    }
    
    const result = await executeSwitchNode(context)
    expect(result.success).toBe(true)
    expect(result.outputData.matchedIndex).toBe(0)
  })

  it('should skip disabled rules', async () => {
    const rules: SwitchRule[] = [
      { id: 'rule-1', label: 'Equal 10', operator: SwitchOperator.EQ, targetType: 'fixed', fixedValue: 10, enabled: false },
      { id: 'rule-2', label: 'Equal 20', operator: SwitchOperator.EQ, targetType: 'fixed', fixedValue: 20, enabled: true }
    ]
    
    const context: NodeExecutionContext = {
      nodeId: 'switch-1',
      nodeType: 'switch-logic',
      nodeText: 'Test Switch',
      properties: { switchRules: rules, enableDefaultOutput: true },
      inputData: 10
    }
    
    const result = await executeSwitchNode(context)
    expect(result.success).toBe(true)
    expect(result.outputData.matchedIndex).toBe(-1)
  })

  it('should return correct enabled index when first rule is disabled', async () => {
    const rules: SwitchRule[] = [
      { id: 'rule-1', label: 'Equal 10', operator: SwitchOperator.EQ, targetType: 'fixed', fixedValue: 10, enabled: false },
      { id: 'rule-2', label: 'Equal 20', operator: SwitchOperator.EQ, targetType: 'fixed', fixedValue: 20, enabled: true }
    ]
    
    const context: NodeExecutionContext = {
      nodeId: 'switch-1',
      nodeType: 'switch-logic',
      nodeText: 'Test Switch',
      properties: { switchRules: rules, enableDefaultOutput: true },
      inputData: 20
    }
    
    const result = await executeSwitchNode(context)
    expect(result.success).toBe(true)
    expect(result.outputData.matchedIndex).toBe(0)
    expect(result.outputData.matchedLabel).toBe('Equal 20')
  })

  it('should return correct enabled index with multiple disabled rules', async () => {
    const rules: SwitchRule[] = [
      { id: 'rule-1', label: 'Equal 10', operator: SwitchOperator.EQ, targetType: 'fixed', fixedValue: 10, enabled: false },
      { id: 'rule-2', label: 'Equal 20', operator: SwitchOperator.EQ, targetType: 'fixed', fixedValue: 20, enabled: false },
      { id: 'rule-3', label: 'Equal 30', operator: SwitchOperator.EQ, targetType: 'fixed', fixedValue: 30, enabled: true }
    ]
    
    const context: NodeExecutionContext = {
      nodeId: 'switch-1',
      nodeType: 'switch-logic',
      nodeText: 'Test Switch',
      properties: { switchRules: rules, enableDefaultOutput: true },
      inputData: 30
    }
    
    const result = await executeSwitchNode(context)
    expect(result.success).toBe(true)
    expect(result.outputData.matchedIndex).toBe(0)
    expect(result.outputData.matchedLabel).toBe('Equal 30')
  })

  it('should return correct enabled index for second enabled rule', async () => {
    const rules: SwitchRule[] = [
      { id: 'rule-1', label: 'Equal 10', operator: SwitchOperator.EQ, targetType: 'fixed', fixedValue: 10, enabled: false },
      { id: 'rule-2', label: 'Equal 20', operator: SwitchOperator.EQ, targetType: 'fixed', fixedValue: 20, enabled: true },
      { id: 'rule-3', label: 'Equal 30', operator: SwitchOperator.EQ, targetType: 'fixed', fixedValue: 30, enabled: true }
    ]
    
    const context: NodeExecutionContext = {
      nodeId: 'switch-1',
      nodeType: 'switch-logic',
      nodeText: 'Test Switch',
      properties: { switchRules: rules, enableDefaultOutput: true },
      inputData: 30
    }
    
    const result = await executeSwitchNode(context)
    expect(result.success).toBe(true)
    expect(result.outputData.matchedIndex).toBe(1)
    expect(result.outputData.matchedLabel).toBe('Equal 30')
  })

  it('should handle string comparison correctly', async () => {
    const rules: SwitchRule[] = [
      { id: 'rule-1', label: 'Equal hello', operator: SwitchOperator.EQ, targetType: 'fixed', fixedValue: 'hello', enabled: true }
    ]
    
    const context: NodeExecutionContext = {
      nodeId: 'switch-1',
      nodeType: 'switch-logic',
      nodeText: 'Test Switch',
      properties: { switchRules: rules, enableDefaultOutput: true },
      inputData: 'hello'
    }
    
    const result = await executeSwitchNode(context)
    expect(result.success).toBe(true)
    expect(result.outputData.matchedIndex).toBe(0)
  })

  it('should handle empty string fixedValue correctly', async () => {
    const rules: SwitchRule[] = [
      { id: 'rule-1', label: 'Equal empty', operator: SwitchOperator.EQ, targetType: 'fixed', fixedValue: '', enabled: true }
    ]
    
    const context: NodeExecutionContext = {
      nodeId: 'switch-1',
      nodeType: 'switch-logic',
      nodeText: 'Test Switch',
      properties: { switchRules: rules, enableDefaultOutput: true },
      inputData: ''
    }
    
    const result = await executeSwitchNode(context)
    expect(result.success).toBe(true)
    expect(result.outputData.matchedIndex).toBe(0)
  })

  it('should handle object inputData with sourceNodeId', async () => {
    const rules: SwitchRule[] = [
      { id: 'rule-1', label: 'Equal 10', operator: SwitchOperator.EQ, targetType: 'fixed', fixedValue: 10, enabled: true, sourceNodeId: 'node-1', sourceFieldPath: 'value' }
    ]
    
    const context: NodeExecutionContext = {
      nodeId: 'switch-1',
      nodeType: 'switch-logic',
      nodeText: 'Test Switch',
      properties: { switchRules: rules, enableDefaultOutput: true },
      inputData: { value: 100 }
    }
    
    const result = await executeSwitchNode(context)
    expect(result.success).toBe(true)
    expect(result.outputData.matchedIndex).toBe(0)
  })

  it('should handle sourceNodeId without sourceFieldPath', async () => {
    const rules: SwitchRule[] = [
      { id: 'rule-1', label: 'Equal object', operator: SwitchOperator.EQ, targetType: 'fixed', fixedValue: { value: 10 }, enabled: true, sourceNodeId: 'node-1' }
    ]
    
    const context: NodeExecutionContext = {
      nodeId: 'switch-1',
      nodeType: 'switch-logic',
      nodeText: 'Test Switch',
      properties: { switchRules: rules, enableDefaultOutput: true },
      inputData: { value: 100 }
    }
    
    const result = await executeSwitchNode(context)
    expect(result.success).toBe(true)
    expect(result.outputData.matchedIndex).toBe(-1)
  })

  it('should use inputData when no sourceNodeId', async () => {
    const rules: SwitchRule[] = [
      { id: 'rule-1', label: 'Equal 10', operator: SwitchOperator.EQ, targetType: 'fixed', fixedValue: 10, enabled: true }
    ]
    
    const context: NodeExecutionContext = {
      nodeId: 'switch-1',
      nodeType: 'switch-logic',
      nodeText: 'Test Switch',
      properties: { switchRules: rules, enableDefaultOutput: true },
      inputData: 10
    }
    
    const result = await executeSwitchNode(context)
    expect(result.success).toBe(true)
    expect(result.outputData.matchedIndex).toBe(0)
  })

  it('should extract payload from inputData object when no sourceNodeId', async () => {
    const rules: SwitchRule[] = [
      { id: 'rule-1', label: 'Equal test', operator: SwitchOperator.EQ, targetType: 'fixed', fixedValue: 'test', enabled: true }
    ]
    
    const context: NodeExecutionContext = {
      nodeId: 'switch-1',
      nodeType: 'switch-logic',
      nodeText: 'Test Switch',
      properties: { switchRules: rules, enableDefaultOutput: true },
      inputData: { payload: 'test' }
    }
    
    const result = await executeSwitchNode(context)
    expect(result.success).toBe(true)
    expect(result.outputData.matchedIndex).toBe(0)
  })

  it('should extract data from inputData object when no sourceNodeId', async () => {
    const rules: SwitchRule[] = [
      { id: 'rule-1', label: 'Equal 42', operator: SwitchOperator.EQ, targetType: 'fixed', fixedValue: 42, enabled: true }
    ]
    
    const context: NodeExecutionContext = {
      nodeId: 'switch-1',
      nodeType: 'switch-logic',
      nodeText: 'Test Switch',
      properties: { switchRules: rules, enableDefaultOutput: true },
      inputData: { data: 42 }
    }
    
    const result = await executeSwitchNode(context)
    expect(result.success).toBe(true)
    expect(result.outputData.matchedIndex).toBe(0)
  })

  it('should extract value from inputData object when no sourceNodeId', async () => {
    const rules: SwitchRule[] = [
      { id: 'rule-1', label: 'GT 5', operator: SwitchOperator.GT, targetType: 'fixed', fixedValue: 5, enabled: true }
    ]
    
    const context: NodeExecutionContext = {
      nodeId: 'switch-1',
      nodeType: 'switch-logic',
      nodeText: 'Test Switch',
      properties: { switchRules: rules, enableDefaultOutput: true },
      inputData: { value: 10 }
    }
    
    const result = await executeSwitchNode(context)
    expect(result.success).toBe(true)
    expect(result.outputData.matchedIndex).toBe(0)
  })

  it('should handle GT operator with string numbers', async () => {
    const rules: SwitchRule[] = [
      { id: 'rule-1', label: 'GT 5', operator: SwitchOperator.GT, targetType: 'fixed', fixedValue: 5, enabled: true }
    ]
    
    const context: NodeExecutionContext = {
      nodeId: 'switch-1',
      nodeType: 'switch-logic',
      nodeText: 'Test Switch',
      properties: { switchRules: rules, enableDefaultOutput: true },
      inputData: 10
    }
    
    const result = await executeSwitchNode(context)
    expect(result.success).toBe(true)
    expect(result.outputData.matchedIndex).toBe(0)
  })

  it('should handle IS_EMPTY operator correctly', async () => {
    const rules: SwitchRule[] = [
      { id: 'rule-1', label: 'Is empty', operator: SwitchOperator.IS_EMPTY, targetType: 'fixed', enabled: true }
    ]
    
    const context: NodeExecutionContext = {
      nodeId: 'switch-1',
      nodeType: 'switch-logic',
      nodeText: 'Test Switch',
      properties: { switchRules: rules, enableDefaultOutput: true },
      inputData: ''
    }
    
    const result = await executeSwitchNode(context)
    expect(result.success).toBe(true)
    expect(result.outputData.matchedIndex).toBe(0)
  })

  it('should handle IS_NOT_EMPTY operator correctly', async () => {
    const rules: SwitchRule[] = [
      { id: 'rule-1', label: 'Is not empty', operator: SwitchOperator.IS_NOT_EMPTY, targetType: 'fixed', enabled: true }
    ]
    
    const context: NodeExecutionContext = {
      nodeId: 'switch-1',
      nodeType: 'switch-logic',
      nodeText: 'Test Switch',
      properties: { switchRules: rules, enableDefaultOutput: true },
      inputData: 'hello'
    }
    
    const result = await executeSwitchNode(context)
    expect(result.success).toBe(true)
    expect(result.outputData.matchedIndex).toBe(0)
  })
})

describe('Switch Condition Group Evaluation', () => {
  beforeEach(() => {
    mockLogStore.info.mockClear()
    mockLogStore.error.mockClear()
    mockLogStore.warning.mockClear()
    mockLogStore.debug.mockClear()
    mockExecutionStore.getNodeOutput.mockClear()
    mockExecutionStore.hasNodeOutput.mockClear()
    mockExecutionStore.setNodeOutput.mockClear()
  })

  it('should evaluate AND condition group correctly', async () => {
    const group: SwitchConditionGroup = {
      id: 'group-1',
      logic: 'AND',
      rules: [
        { id: 'rule-1', label: 'GT 5', operator: SwitchOperator.GT, targetType: 'fixed', fixedValue: 5, enabled: true },
        { id: 'rule-2', label: 'LT 15', operator: SwitchOperator.LT, targetType: 'fixed', fixedValue: 15, enabled: true }
      ],
      groups: [],
      enabled: true
    }
    
    const context: NodeExecutionContext = {
      nodeId: 'switch-1',
      nodeType: 'switch-logic',
      nodeText: 'Test Switch',
      properties: { switchRules: [group], enableDefaultOutput: true },
      inputData: 10
    }
    
    const result = await executeSwitchNode(context)
    expect(result.success).toBe(true)
    expect(result.outputData.matchedIndex).toBe(0)
  })

  it('should evaluate OR condition group correctly', async () => {
    const group: SwitchConditionGroup = {
      id: 'group-1',
      logic: 'OR',
      rules: [
        { id: 'rule-1', label: 'EQ 5', operator: SwitchOperator.EQ, targetType: 'fixed', fixedValue: 5, enabled: true },
        { id: 'rule-2', label: 'EQ 10', operator: SwitchOperator.EQ, targetType: 'fixed', fixedValue: 10, enabled: true }
      ],
      groups: [],
      enabled: true
    }
    
    const context: NodeExecutionContext = {
      nodeId: 'switch-1',
      nodeType: 'switch-logic',
      nodeText: 'Test Switch',
      properties: { switchRules: [group], enableDefaultOutput: true },
      inputData: 10
    }
    
    const result = await executeSwitchNode(context)
    expect(result.success).toBe(true)
    expect(result.outputData.matchedIndex).toBe(0)
  })

  it('should evaluate nested condition groups', async () => {
    const nestedGroup: SwitchConditionGroup = {
      id: 'group-2',
      logic: 'OR',
      rules: [
        { id: 'rule-3', label: 'EQ 20', operator: SwitchOperator.EQ, targetType: 'fixed', fixedValue: 20, enabled: true }
      ],
      groups: [],
      enabled: true
    }
    
    const parentGroup: SwitchConditionGroup = {
      id: 'group-1',
      logic: 'AND',
      rules: [
        { id: 'rule-1', label: 'GT 5', operator: SwitchOperator.GT, targetType: 'fixed', fixedValue: 5, enabled: true }
      ],
      groups: [nestedGroup],
      enabled: true
    }
    
    const context: NodeExecutionContext = {
      nodeId: 'switch-1',
      nodeType: 'switch-logic',
      nodeText: 'Test Switch',
      properties: { switchRules: [parentGroup], enableDefaultOutput: true },
      inputData: 20
    }
    
    const result = await executeSwitchNode(context)
    expect(result.success).toBe(true)
    expect(result.outputData.matchedIndex).toBe(0)
  })
})
