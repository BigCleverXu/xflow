import { useLogStore } from '@/stores/log'
import type { LogEntry, LogEntryDetails } from '@/types/model/log'
import { toMillis, toISOString } from '@/utils/dateUtils'

interface OperationInfo {
  startTime: number
  metadata?: Record<string, any>
}

interface NodeExecutionInfo {
  nodeId: string
  nodeType: string
  duration: number
  inputSize: number
  outputSize?: number
  timestamp: number
}

interface OperationStats {
  operationName: string
  count: number
  totalDuration: number
  avgDuration: number
  minDuration: number
  maxDuration: number
}

interface OperationRecord {
  operationName: string
  duration: number
  metadata?: Record<string, any>
  timestamp: number
}

class PerformanceMonitor {
  private enabled: boolean = false
  private operations: Map<string, OperationInfo> = new Map()
  private nodeExecutions: NodeExecutionInfo[] = []
  private operationRecords: OperationRecord[] = []
  private startTime: number = toMillis()

  private getLogStore() {
    return useLogStore()
  }

  private logPerformance(message: string, details?: LogEntryDetails) {
    const logStore = this.getLogStore()
    logStore.performance('INFO', message, { ...details, source: 'PerformanceMonitor' })
  }

  enable(): void {
    this.enabled = true
    this.logPerformance('性能监控已启用')
  }

  disable(): void {
    this.enabled = false
    this.logPerformance('性能监控已禁用')
  }

  startOperation(operationName: string, metadata?: Record<string, any>): void {
    if (!this.enabled) return

    this.operations.set(operationName, {
      startTime: performance.now(),
      metadata,
    })

    this.logPerformance(`操作开始: ${operationName}`, { ...metadata })
  }

  endOperation(operationName: string, metadata?: Record<string, any>): void {
    if (!this.enabled) return

    const operation = this.operations.get(operationName)
    if (!operation) {
      console.warn(`未找到操作: ${operationName}`)
      return
    }

    const duration = performance.now() - operation.startTime
    
    this.operationRecords.push({
      operationName,
      duration,
      metadata: { ...operation.metadata, ...metadata },
      timestamp: toMillis(),
    })

    this.logPerformance(`操作完成: ${operationName}`, {
      duration,
      ...operation.metadata,
      ...metadata,
    })

    this.operations.delete(operationName)
  }

  recordNodeExecution(
    nodeId: string,
    nodeType: string,
    duration: number,
    inputSize: number,
    outputSize?: number
  ): void {
    if (!this.enabled) return

    this.nodeExecutions.push({
      nodeId,
      nodeType,
      duration,
      inputSize,
      outputSize,
      timestamp: toMillis(),
    })

    this.logPerformance(`节点执行完成: ${nodeType}`, {
      nodeId,
      nodeType,
      duration,
      inputSize,
      outputSize,
    })
  }

  logSummary(): void {
    if (!this.enabled) return

    const totalTime = toMillis() - this.startTime
    const avgNodeExecutionTime = this.nodeExecutions.length > 0
      ? this.nodeExecutions.reduce((sum, exec) => sum + exec.duration, 0) / this.nodeExecutions.length
      : 0

    this.logPerformance('性能监控摘要', {
      duration: totalTime,
      nodeType: 'summary',
      totalNodes: this.nodeExecutions.length,
      avgNodeExecutionTime,
    })

    const nodeTypeStats = this.nodeExecutions.reduce((stats, exec) => {
      if (!stats[exec.nodeType]) {
        stats[exec.nodeType] = {
          count: 0,
          totalDuration: 0,
          avgDuration: 0,
        }
      }

      stats[exec.nodeType].count++
      stats[exec.nodeType].totalDuration += exec.duration
      stats[exec.nodeType].avgDuration = stats[exec.nodeType].totalDuration / stats[exec.nodeType].count

      return stats
    }, {} as Record<string, { count: number; totalDuration: number; avgDuration: number }>)

    if (Object.keys(nodeTypeStats).length > 0) {
      Object.entries(nodeTypeStats).forEach(([nodeType, stats]) => {
        this.logPerformance(`节点类型统计: ${nodeType}`, {
          nodeType,
          duration: stats.avgDuration,
          count: stats.count,
          totalDuration: stats.totalDuration,
        })
      })
    }
  }

  clear(): void {
    this.operations.clear()
    this.nodeExecutions = []
    this.operationRecords = []
    this.startTime = toMillis()
    this.logPerformance('性能监控数据已清除')
  }

  getData(): {
    operations: Map<string, OperationInfo>
    nodeExecutions: NodeExecutionInfo[]
    operationRecords: OperationRecord[]
    startTime: number
  } {
    return {
      operations: this.operations,
      nodeExecutions: this.nodeExecutions,
      operationRecords: this.operationRecords,
      startTime: this.startTime,
    }
  }

  getPerformanceLogs(): LogEntry[] {
    const logStore = this.getLogStore()
    return logStore.getLogsByCategory('PERFORMANCE')
  }

  getOperationStats(): OperationStats[] {
    const statsMap = new Map<string, { durations: number[]; count: number }>()

    this.operationRecords.forEach(record => {
      if (!statsMap.has(record.operationName)) {
        statsMap.set(record.operationName, { durations: [], count: 0 })
      }
      const stats = statsMap.get(record.operationName)!
      stats.durations.push(record.duration)
      stats.count++
    })

    const result: OperationStats[] = []
    statsMap.forEach((stats, operationName) => {
      const totalDuration = stats.durations.reduce((sum, d) => sum + d, 0)
      result.push({
        operationName,
        count: stats.count,
        totalDuration,
        avgDuration: totalDuration / stats.count,
        minDuration: Math.min(...stats.durations),
        maxDuration: Math.max(...stats.durations),
      })
    })

    return result
  }

  exportPerformanceData(): {
    summary: {
      totalRuntime: number
      totalNodeExecutions: number
      totalOperations: number
      avgNodeExecutionTime: number
    }
    nodeExecutions: NodeExecutionInfo[]
    operationStats: OperationStats[]
    operationRecords: OperationRecord[]
    exportedAt: string
  } {
    const totalTime = toMillis() - this.startTime
    const avgNodeExecutionTime = this.nodeExecutions.length > 0
      ? this.nodeExecutions.reduce((sum, exec) => sum + exec.duration, 0) / this.nodeExecutions.length
      : 0

    return {
      summary: {
        totalRuntime: totalTime,
        totalNodeExecutions: this.nodeExecutions.length,
        totalOperations: this.operationRecords.length,
        avgNodeExecutionTime,
      },
      nodeExecutions: [...this.nodeExecutions],
      operationStats: this.getOperationStats(),
      operationRecords: [...this.operationRecords],
      exportedAt: toISOString(),
    }
  }
}

export const performanceMonitor = new PerformanceMonitor()
