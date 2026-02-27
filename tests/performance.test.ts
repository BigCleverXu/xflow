import { describe, it, beforeAll, afterAll, expect, vi } from 'vitest'
import { performanceMonitor } from '../src/utils/performanceMonitor'
import { AsyncTaskRunner } from '../src/utils/asyncTask'

vi.mock('../src/utils/performanceMonitor', () => {
  const nodeExecutions: any[] = []
  return {
    performanceMonitor: {
      enable: vi.fn(),
      disable: vi.fn(),
      clear: vi.fn().mockImplementation(() => { nodeExecutions.length = 0 }),
      startOperation: vi.fn(),
      endOperation: vi.fn(),
      recordNodeExecution: vi.fn().mockImplementation((nodeId: string, nodeType: string, duration: number, inputSize?: number, outputSize?: number) => {
        nodeExecutions.push({ nodeId, nodeType, duration, inputSize, outputSize })
      }),
      getData: vi.fn().mockReturnValue({ nodeExecutions }),
      logSummary: vi.fn()
    }
  }
})

describe('性能基准测试', () => {
  beforeAll(() => {
    performanceMonitor.enable()
    performanceMonitor.clear()
  })

  afterAll(() => {
    performanceMonitor.logSummary()
    performanceMonitor.disable()
  })

  it('测试异步任务执行性能', async () => {
    const singleTaskStart = performance.now()
    await AsyncTaskRunner.run(() => Promise.resolve('success'))
    const singleTaskDuration = performance.now() - singleTaskStart

    performanceMonitor.startOperation('async-task-benchmark')
    performanceMonitor.endOperation('async-task-benchmark', {
      'single-async-task': `${singleTaskDuration.toFixed(2)}ms`
    })

    const parallelTasks = Array.from({ length: 10 }, (_, i) => 
      () => Promise.resolve(`task-${i}`)
    )
    const parallelStart = performance.now()
    await AsyncTaskRunner.runAll(parallelTasks)
    const parallelDuration = performance.now() - parallelStart

    performanceMonitor.startOperation('parallel-tasks')
    performanceMonitor.endOperation('parallel-tasks', {
      'parallel-async-tasks': `${parallelDuration.toFixed(2)}ms`
    })

    const serialTasks = Array.from({ length: 10 }, (_, i) => 
      () => Promise.resolve(`task-${i}`)
    )
    const serialStart = performance.now()
    await AsyncTaskRunner.runSerial(serialTasks)
    const serialDuration = performance.now() - serialStart

    performanceMonitor.startOperation('serial-tasks')
    performanceMonitor.endOperation('serial-tasks', {
      'serial-async-tasks': `${serialDuration.toFixed(2)}ms`
    })

    expect(singleTaskDuration).toBeLessThan(100)
    expect(parallelDuration).toBeLessThan(1000)
  })

  it('测试循环性能', async () => {
    performanceMonitor.startOperation('loop-benchmark')

    const loopStart = performance.now()
    let sum = 0
    for (let i = 0; i < 10000; i++) {
      sum += i
    }
    const loopDuration = performance.now() - loopStart

    performanceMonitor.endOperation('loop-benchmark', {
      '10000-loops': `${loopDuration.toFixed(2)}ms`,
      result: sum
    })

    expect(loopDuration).toBeLessThan(10)
  })

  it('测试对象创建性能', async () => {
    performanceMonitor.startOperation('object-creation-benchmark')

    const objectStart = performance.now()
    const objects = []
    for (let i = 0; i < 1000; i++) {
      objects.push({
        id: i,
        name: `object-${i}`,
        value: Math.random(),
        nested: {
          level1: {
            level2: {
              value: i
            }
          }
        }
      })
    }
    const objectDuration = performance.now() - objectStart

    performanceMonitor.endOperation('object-creation-benchmark', {
      '1000-objects-creation': `${objectDuration.toFixed(2)}ms`,
      createdCount: objects.length
    })

    expect(objectDuration).toBeLessThan(100)
    expect(objects.length).toBe(1000)
  })

  it('测试节点执行记录性能', async () => {
    const recordStart = performance.now()
    
    for (let i = 0; i < 100; i++) {
      performanceMonitor.recordNodeExecution(
        `node-${i}`,
        i % 3 === 0 ? 'start' : i % 3 === 1 ? 'process' : 'end',
        Math.random() * 10,
        100,
        200
      )
    }
    
    const recordDuration = performance.now() - recordStart

    performanceMonitor.startOperation('node-record-benchmark')
    performanceMonitor.endOperation('node-record-benchmark', {
      '100-node-records': `${recordDuration.toFixed(2)}ms`
    })

    const data = performanceMonitor.getData()
    expect(data.nodeExecutions.length).toBe(100)
    expect(recordDuration).toBeLessThan(50)
  })

  it('测试性能监控数据获取', async () => {
    performanceMonitor.clear()
    
    performanceMonitor.startOperation('test-op')
    
    performanceMonitor.recordNodeExecution('test-node-1', 'test-type', 5.5, 10, 20)
    performanceMonitor.recordNodeExecution('test-node-2', 'test-type', 3.2, 5)
    
    const data = performanceMonitor.getData()
    
    expect(data.nodeExecutions.length).toBe(2)
    expect(data.nodeExecutions[0].nodeId).toBe('test-node-1')
    expect(data.nodeExecutions[0].nodeType).toBe('test-type')
    expect(data.nodeExecutions[0].duration).toBe(5.5)
    expect(data.nodeExecutions[0].inputSize).toBe(10)
    expect(data.nodeExecutions[0].outputSize).toBe(20)
    
    performanceMonitor.endOperation('test-op')
  })
})
