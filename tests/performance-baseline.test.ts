import { describe, it, beforeAll, afterAll } from 'vitest'

// 简化的性能监控工具
class SimplePerformanceMonitor {
  private metrics: Array<{ name: string; duration: number }> = []

  addMetric(name: string, duration: number) {
    this.metrics.push({ name, duration })
  }

  logSummary() {
    console.log('=== 性能监控摘要 ===')
    this.metrics.forEach(metric => {
      console.log(`  ${metric.name}: ${metric.duration.toFixed(2)}ms`)
    })
    console.log('==================')
  }

  clear() {
    this.metrics = []
  }
}

const monitor = new SimplePerformanceMonitor()

describe('性能基准测试（重构前）', () => {
  beforeAll(() => {
    monitor.clear()
  })

  afterAll(() => {
    monitor.logSummary()
  })

  it('测试循环性能', async () => {
    // 测试 10000 次循环
    const start = performance.now()
    let sum = 0
    for (let i = 0; i < 10000; i++) {
      sum += i
    }
    const duration = performance.now() - start
    monitor.addMetric('10000-loops', duration)
  })

  it('测试对象创建性能', async () => {
    // 测试创建 1000 个对象
    const start = performance.now()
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
    const duration = performance.now() - start
    monitor.addMetric('1000-objects-creation', duration)
  })
})
