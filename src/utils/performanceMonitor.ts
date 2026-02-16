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

class PerformanceMonitor {
  private enabled: boolean = false
  private operations: Map<string, OperationInfo> = new Map()
  private nodeExecutions: NodeExecutionInfo[] = []
  private startTime: number = Date.now()

  /**
   * 启用性能监控
   */
  enable(): void {
    this.enabled = true
    console.log('性能监控已启用')
  }

  /**
   * 禁用性能监控
   */
  disable(): void {
    this.enabled = false
    console.log('性能监控已禁用')
  }

  /**
   * 开始操作性能监控
   * @param operationName 操作名称
   */
  startOperation(operationName: string): void {
    if (!this.enabled) return

    this.operations.set(operationName, {
      startTime: performance.now(),
    })
  }

  /**
   * 结束操作性能监控
   * @param operationName 操作名称
   * @param metadata 操作元数据
   */
  endOperation(operationName: string, metadata?: Record<string, any>): void {
    if (!this.enabled) return

    const operation = this.operations.get(operationName)
    if (!operation) {
      console.warn(`未找到操作: ${operationName}`)
      return
    }

    const duration = performance.now() - operation.startTime
    console.log(`操作 ${operationName} 执行时间: ${duration.toFixed(2)}ms`, metadata)

    this.operations.delete(operationName)
  }

  /**
   * 记录节点执行性能
   * @param nodeId 节点ID
   * @param nodeType 节点类型
   * @param duration 执行时间
   * @param inputSize 输入数据大小
   * @param outputSize 输出数据大小
   */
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

  /**
   * 记录性能摘要
   */
  logSummary(): void {
    if (!this.enabled) return

    const totalTime = Date.now() - this.startTime
    const avgNodeExecutionTime = this.nodeExecutions.length > 0
      ? this.nodeExecutions.reduce((sum, exec) => sum + exec.duration, 0) / this.nodeExecutions.length
      : 0

    console.log('\n=== 性能监控摘要 ===')
    console.log(`总运行时间: ${(totalTime / 1000).toFixed(2)}s`)
    console.log(`执行节点数: ${this.nodeExecutions.length}`)
    console.log(`平均节点执行时间: ${avgNodeExecutionTime.toFixed(2)}ms`)

    // 按节点类型统计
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
      console.log('\n节点类型执行统计:')
      Object.entries(nodeTypeStats).forEach(([nodeType, stats]) => {
        console.log(`  ${nodeType}: ${stats.count}次, 总时间: ${stats.totalDuration.toFixed(2)}ms, 平均: ${stats.avgDuration.toFixed(2)}ms`)
      })
    }

    console.log('==================\n')
  }

  /**
   * 清除性能监控数据
   */
  clear(): void {
    this.operations.clear()
    this.nodeExecutions = []
    this.startTime = Date.now()
  }

  /**
   * 获取性能监控数据
   */
  getData(): {
    operations: Map<string, OperationInfo>
    nodeExecutions: NodeExecutionInfo[]
    startTime: number
  } {
    return {
      operations: this.operations,
      nodeExecutions: this.nodeExecutions,
      startTime: this.startTime,
    }
  }
}

// 导出单例实例
export const performanceMonitor = new PerformanceMonitor()
