import { describe, it, expect, vi } from 'vitest'
import { registerStorageNodes } from '../storage'

describe('Storage Nodes', () => {
  it('should register storage nodes without errors', () => {
    // 模拟LogicFlow实例
    const mockLf = {
      register: vi.fn()
    }

    // 测试注册函数是否能正常执行
    expect(() => registerStorageNodes(mockLf as any)).not.toThrow()

    // 验证register方法被调用了3次（文件操作、数据库、上下文存储）
    expect(mockLf.register).toHaveBeenCalledTimes(3)
  })

  it('should register file storage node with correct configuration', () => {
    const registeredNodes = []
    const mockLf = {
      register: config => {
        registeredNodes.push(config)
      }
    }

    registerStorageNodes(mockLf as any)

    const fileStorageNode = registeredNodes.find(node => node.type === 'file-storage')
    expect(fileStorageNode).toBeDefined()
    expect(fileStorageNode.type).toBe('file-storage')
  })

  it('should register database storage node with correct configuration', () => {
    const registeredNodes = []
    const mockLf = {
      register: config => {
        registeredNodes.push(config)
      }
    }

    registerStorageNodes(mockLf as any)

    const databaseStorageNode = registeredNodes.find(node => node.type === 'database-storage')
    expect(databaseStorageNode).toBeDefined()
    expect(databaseStorageNode.type).toBe('database-storage')
  })

  it('should register context storage node with correct configuration', () => {
    const registeredNodes = []
    const mockLf = {
      register: config => {
        registeredNodes.push(config)
      }
    }

    registerStorageNodes(mockLf as any)

    const contextStorageNode = registeredNodes.find(node => node.type === 'context-storage')
    expect(contextStorageNode).toBeDefined()
    expect(contextStorageNode.type).toBe('context-storage')
  })
})
