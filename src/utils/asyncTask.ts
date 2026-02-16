export interface AsyncTaskOptions<T = any> {
  timeout?: number
  retries?: number
  retryDelay?: number
  onError?: (error: Error, attempt: number) => void
  onSuccess?: (result: T) => void
  onComplete?: () => void
}

export interface AsyncTaskResult<T = any> {
  success: boolean
  result?: T
  error?: Error
}

class AsyncTaskRunner {
  /**
   * 运行异步任务
   * @param task 任务函数
   * @param options 任务选项
   * @returns 任务结果
   */
  static async run<T = any>(
    task: () => Promise<T>,
    options: AsyncTaskOptions<T> = {}
  ): Promise<AsyncTaskResult<T>> {
    const {
      timeout = 30000,
      retries = 0,
      retryDelay = 1000,
      onError,
      onSuccess,
      onComplete
    } = options

    let attempt = 0

    while (attempt <= retries) {
      try {
        const result = await this.runWithTimeout(task, timeout)
        
        onSuccess?.(result)
        onComplete?.()
        
        return {
          success: true,
          result
        }
      } catch (error) {
        attempt++
        
        onError?.(error as Error, attempt)
        
        if (attempt > retries) {
          onComplete?.()
          
          return {
            success: false,
            error: error as Error
          }
        }
        
        await this.delay(retryDelay)
      }
    }

    return {
      success: false,
      error: new Error('未知错误')
    }
  }

  /**
   * 带超时的任务执行
   * @param task 任务函数
   * @param timeout 超时时间
   * @returns 任务结果
   */
  private static async runWithTimeout<T = any>(
    task: () => Promise<T>,
    timeout: number
  ): Promise<T> {
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => {
        reject(new Error(`任务超时 (${timeout}ms)`))
      }, timeout)
    })

    return Promise.race([task(), timeoutPromise])
  }

  /**
   * 延迟执行
   * @param ms 延迟时间
   * @returns Promise
   */
  private static delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  /**
   * 并行执行多个任务
   * @param tasks 任务数组
   * @param options 任务选项
   * @returns 任务结果数组
   */
  static async runAll<T = any>(
    tasks: Array<() => Promise<T>>,
    options: AsyncTaskOptions<T> = {}
  ): Promise<AsyncTaskResult<T>[]> {
    const taskPromises = tasks.map(task => this.run(task, options))
    return Promise.all(taskPromises)
  }

  /**
   * 串行执行多个任务
   * @param tasks 任务数组
   * @param options 任务选项
   * @returns 任务结果数组
   */
  static async runSerial<T = any>(
    tasks: Array<() => Promise<T>>,
    options: AsyncTaskOptions<T> = {}
  ): Promise<AsyncTaskResult<T>[]> {
    const results: AsyncTaskResult<T>[] = []
    
    for (const task of tasks) {
      const result = await this.run(task, options)
      results.push(result)
      
      if (!result.success && options.retries === undefined) {
        break
      }
    }
    
    return results
  }
}

export { AsyncTaskRunner }
