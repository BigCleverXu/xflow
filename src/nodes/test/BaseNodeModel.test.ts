/*
 * @Author: xyj
 * @Date: 2026-02-12 15:40:11
 * @LastEditors: xyj
 * @LastEditTime: 2026-02-12 15:47:00
 * @Description: 文件说明
 */
import { describe, it, expect } from 'vitest'
import { BaseNodeModel } from '../base/BaseNodeModel'

describe('BaseNodeModel', () => {
  // 测试BaseNodeModel是否存在
  it('should be defined', () => {
    expect(BaseNodeModel).toBeDefined()
  })

  // 测试BaseNodeModel是否可以被继承
  it('should be extendable', () => {
    expect(() => {
      class TestNodeModel extends BaseNodeModel {
        protected getDefaultText(): string {
          return 'Test Node'
        }
      }
    }).not.toThrow()
  })
})
