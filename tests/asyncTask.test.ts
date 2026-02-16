import { AsyncTaskRunner, runAsyncTask } from '../src/utils/asyncTask'

describe('AsyncTaskRunner', () => {
  describe('run', () => {
    it('should execute a successful task', async () => {
      const task = () => Promise.resolve('success')
      const result = await AsyncTaskRunner.run(task)

      expect(result.success).toBe(true)
      expect(result.result).toBe('success')
      expect(result.attempts).toBe(1)
      expect(result.duration).toBeGreaterThanOrEqual(0)
    })

    it('should handle task failure', async () => {
      const errorMessage = 'Task failed'
      const task = () => Promise.reject(new Error(errorMessage))
      const result = await AsyncTaskRunner.run(task)

      expect(result.success).toBe(false)
      expect(result.error).toBeInstanceOf(Error)
      expect(result.error?.message).toBe(errorMessage)
      expect(result.attempts).toBe(1)
    })

    it('should handle task timeout', async () => {
      const task = () => new Promise(resolve => setTimeout(resolve, 1000))
      const result = await AsyncTaskRunner.run(task, { timeout: 100 })

      expect(result.success).toBe(false)
      expect(result.error?.message).toContain('Task timeout')
    })

    it('should retry failed tasks', async () => {
      let attempts = 0
      const task = () => {
        attempts++
        return Promise.reject(new Error('Retry error'))
      }

      const result = await AsyncTaskRunner.run(task, {
        retries: 2,
        retryDelay: 10
      })

      expect(result.success).toBe(false)
      expect(attempts).toBe(3) // 1 initial + 2 retries
    })

    it('should succeed on retry', async () => {
      let attempts = 0
      const task = () => {
        attempts++
        if (attempts < 3) {
          return Promise.reject(new Error('Retry error'))
        }
        return Promise.resolve('Success after retry')
      }

      const result = await AsyncTaskRunner.run(task, {
        retries: 3,
        retryDelay: 10
      })

      expect(result.success).toBe(true)
      expect(result.result).toBe('Success after retry')
      expect(attempts).toBe(3)
    })

    it('should call callback functions', async () => {
      const onSuccess = vi.fn()
      const onError = vi.fn()
      const onComplete = vi.fn()

      const task = () => Promise.resolve('success')
      await AsyncTaskRunner.run(task, {
        onSuccess,
        onError,
        onComplete
      })

      expect(onSuccess).toHaveBeenCalledWith('success')
      expect(onError).not.toHaveBeenCalled()
      expect(onComplete).toHaveBeenCalled()
    })

    it('should call error callback on failure', async () => {
      const onSuccess = vi.fn()
      const onError = vi.fn()
      const onComplete = vi.fn()

      const task = () => Promise.reject(new Error('Task failed'))
      await AsyncTaskRunner.run(task, {
        onSuccess,
        onError,
        onComplete
      })

      expect(onSuccess).not.toHaveBeenCalled()
      expect(onError).toHaveBeenCalled()
      expect(onComplete).toHaveBeenCalled()
    })
  })

  describe('runParallel', () => {
    it('should execute multiple tasks in parallel', async () => {
      const task1 = () => Promise.resolve('task1')
      const task2 = () => Promise.resolve('task2')
      const task3 = () => Promise.resolve('task3')

      const results = await AsyncTaskRunner.runParallel([task1, task2, task3])

      expect(results).toHaveLength(3)
      expect(results[0].success).toBe(true)
      expect(results[1].success).toBe(true)
      expect(results[2].success).toBe(true)
      expect(results[0].result).toBe('task1')
      expect(results[1].result).toBe('task2')
      expect(results[2].result).toBe('task3')
    })
  })

  describe('runSerial', () => {
    it('should execute multiple tasks in serial', async () => {
      const order: string[] = []
      const task1 = () => {
        order.push('task1')
        return Promise.resolve('task1')
      }
      const task2 = () => {
        order.push('task2')
        return Promise.resolve('task2')
      }
      const task3 = () => {
        order.push('task3')
        return Promise.resolve('task3')
      }

      const results = await AsyncTaskRunner.runSerial([task1, task2, task3])

      expect(results).toHaveLength(3)
      expect(order).toEqual(['task1', 'task2', 'task3'])
      expect(results[0].result).toBe('task1')
      expect(results[1].result).toBe('task2')
      expect(results[2].result).toBe('task3')
    })
  })

  describe('createTask', () => {
    it('should create a reusable task', async () => {
      const taskFn = () => Promise.resolve('success')
      const task = AsyncTaskRunner.createTask(taskFn)

      const result1 = await task()
      const result2 = await task()

      expect(result1.success).toBe(true)
      expect(result2.success).toBe(true)
      expect(result1.result).toBe('success')
      expect(result2.result).toBe('success')
    })
  })

  describe('Helper functions', () => {
    it('runAsyncTask should work', async () => {
      const task = () => Promise.resolve('success')
      const result = await runAsyncTask(task)

      expect(result.success).toBe(true)
      expect(result.result).toBe('success')
    })
  })
})
