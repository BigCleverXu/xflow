import { describe, it, expect, vi } from 'vitest'
import { executeDelayNode } from '@/nodes/executors/nodes/delayNode'
import type { NodeExecutionContext } from '@/types/executor'

vi.mock('@/nodes/executors/utils', () => ({
  getNodeText: vi.fn(() => '延迟节点'),
}))

describe('executeDelayNode', () => {
  const createMockContext = (
    properties: Record<string, any>,
    inputData: any = {},
  ): NodeExecutionContext => {
    return {
      nodeId: 'delay-node-1',
      nodeType: 'delay-node',
      properties,
      inputData,
      executionId: 'exec-1',
      traceId: 'trace-1',
      workflowId: 'workflow-1',
      versionNumber: 1,
    } as any
  }

  it('应该延迟指定的毫秒数', async () => {
    const context = createMockContext({
      timeout: 100,
      units: 'milliseconds',
    })

    const startTime = Date.now()
    const result = await executeDelayNode(context)
    const elapsed = Date.now() - startTime

    expect(result.success).toBe(true)
    expect(elapsed).toBeGreaterThanOrEqual(90)
    expect(result.outputData).toEqual({})
  })

  it('应该延迟指定的秒数', async () => {
    const context = createMockContext({
      timeout: 0.1,
      units: 'seconds',
    })

    const startTime = Date.now()
    const result = await executeDelayNode(context)
    const elapsed = Date.now() - startTime

    expect(result.success).toBe(true)
    expect(elapsed).toBeGreaterThanOrEqual(90)
  })

  it('应该延迟指定的分钟数', async () => {
    const context = createMockContext({
      timeout: 0.002,
      units: 'minutes',
    })

    const startTime = Date.now()
    const result = await executeDelayNode(context)
    const elapsed = Date.now() - startTime

    expect(result.success).toBe(true)
    expect(elapsed).toBeGreaterThanOrEqual(100)
  })

  it('应该使用默认延迟值', async () => {
    const context = createMockContext({})

    const result = await executeDelayNode(context)

    expect(result.success).toBe(true)
  })

  it('应该传递输入数据到输出', async () => {
    const inputData = { key: 'value', nested: { data: 'test' } }
    const context = createMockContext(
      {
        timeout: 10,
        units: 'milliseconds',
      },
      inputData,
    )

    const result = await executeDelayNode(context)

    expect(result.outputData).toEqual(inputData)
  })
})
