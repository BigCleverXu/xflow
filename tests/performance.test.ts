import { describe, it, beforeAll, afterAll } from 'vitest'
import { performanceMonitor } from '../src/utils/performanceMonitor'
import { AsyncTaskRunner } from '../src/utils/asyncTask'
import { BaseNodeModel, StartNodeModel, EndNodeModel } from '../src/nodes/base'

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
    performanceMonitor.startOperation('async-task-benchmark')

    // 测试单个异步任务
    const singleTaskStart = performance.now()
    await AsyncTaskRunner.run(() => Promise.resolve('success'))
    const singleTaskDuration = performance.now() - singleTaskStart
    performanceMonitor.addMetric('single-async-task', singleTaskDuration)

    // 测试并行任务
    const parallelTasks = Array.from({ length: 10 }, (_, i) => 
      () => Promise.resolve(`task-${i}`)
    )
    const parallelStart = performance.now()
    await AsyncTaskRunner.runParallel(parallelTasks)
    const parallelDuration = performance.now() - parallelStart
    performanceMonitor.addMetric('parallel-async-tasks', parallelDuration)

    // 测试串行任务
    const serialTasks = Array.from({ length: 10 }, (_, i) => 
      () => Promise.resolve(`task-${i}`)
    )
    const serialStart = performance.now()
    await AsyncTaskRunner.runSerial(serialTasks)
    const serialDuration = performance.now() - serialStart
    performanceMonitor.addMetric('serial-async-tasks', serialDuration)

    performanceMonitor.endOperation('async-task-benchmark')
  })

  it('测试循环性能', async () => {
    performanceMonitor.startOperation('loop-benchmark')

    // 测试 10000 次循环
    const loopStart = performance.now()
    let sum = 0
    for (let i = 0; i < 10000; i++) {
      sum += i
    }
    const loopDuration = performance.now() - loopStart
    performanceMonitor.addMetric('10000-loops', loopDuration)

    performanceMonitor.endOperation('loop-benchmark')
  })

  it('测试对象创建性能', async () => {
    performanceMonitor.startOperation('object-creation-benchmark')

    // 测试创建 1000 个对象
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
    performanceMonitor.addMetric('1000-objects-creation', objectDuration)

    performanceMonitor.endOperation('object-creation-benchmark')
  })

  it('测试节点模型创建性能', async () => {
    performanceMonitor.startOperation('node-creation-benchmark')

    // 测试创建 100 个节点模型
    const nodeStart = performance.now()
    const nodes = []
    for (let i = 0; i < 100; i++) {
      if (i === 0) {
        nodes.push(new StartNodeModel({
          id: `start-${i}`,
          type: 'start',
          properties: {
            name: '开始节点',
            inputs: []
          }
        }))
      } else if (i === 99) {
        nodes.push(new EndNodeModel({
          id: `end-${i}`,
          type: 'end',
          properties: {
            name: '结束节点',
            outputs: []
          }
        }))
      } else {
        nodes.push(new BaseNodeModel({
          id: `node-${i}`,
          type: 'process',
          properties: {
            name: `处理节点-${i}`,
            inputs: [],
            outputs: []
          }
        }))
      }
    }
    const nodeDuration = performance.now() - nodeStart
    performanceMonitor.addMetric('100-nodes-creation', nodeDuration)

    performanceMonitor.endOperation('node-creation-benchmark')
  })


})
