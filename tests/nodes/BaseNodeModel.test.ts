import { describe, it, expect } from 'vitest'
import { BaseHtmlNodeModel } from '@/nodes/base/BaseHtmlNodeModel'

describe('BaseHtmlNodeModel', () => {
  it('should be defined', () => {
    expect(BaseHtmlNodeModel).toBeDefined()
  })

  it('should be extendable', () => {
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
