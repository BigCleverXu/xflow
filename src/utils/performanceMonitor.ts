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
  private startTime: number = Date.now()

  enable(): void {
    this.enabled = true
  }

  disable(): void {
    this.enabled = false
  }

  startOperation(operationName: string, metadata?: Record<string, any>): void {
    if (!this.enabled) return

    this.operations.set(operationName, {
      startTime: performance.now(),
      metadata,
    })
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
      timestamp: Date.now(),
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
      timestamp: Date.now(),
    })
  }

  logSummary(): void {
    if (!this.enabled) return

    const totalTime = Date.now() - this.startTime
    const avgNodeExecutionTime = this.nodeExecutions.length > 0
      ? this.nodeExecutions.reduce((sum, exec) => sum + exec.duration, 0) / this.nodeExecutions.length
      : 0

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

    console.log('性能监控摘要:', {
      totalTime,
      totalNodes: this.nodeExecutions.length,
      avgNodeExecutionTime,
      nodeTypeStats
    })
  }

  clear(): void {
    this.operations.clear()
    this.nodeExecutions = []
    this.operationRecords = []
    this.startTime = Date.now()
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
    const totalTime = Date.now() - this.startTime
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
      exportedAt: new Date().toISOString(),
    }
  }
}

export const performanceMonitor = new PerformanceMonitor()
