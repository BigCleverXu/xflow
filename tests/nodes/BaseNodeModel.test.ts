import { describe, it, expect } from 'vitest'
import { BaseHtmlNodeModel } from '@/nodes/base/BaseHtmlNodeModel'

describe('BaseHtmlNodeModel', () => {
  it('应该被定义', () => {
    expect(BaseHtmlNodeModel).toBeDefined()
  })

  it('应该是可扩展的', () => {
    expect(() => {
      class TestNodeModel extends BaseHtmlNodeModel {
        getDefaultText(): string {
          return 'Test Node'
        }
      }
      return TestNodeModel
    }).not.toThrow()
  })
})
