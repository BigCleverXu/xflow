import { test as base, Page } from '@playwright/test'

/**
 * 自定义测试夹具
 * 可以在这里扩展测试功能，添加自定义的页面对象、工具方法等
 */

// 定义自定义夹具类型
type MyFixtures = {
  // 可以添加自定义夹具，例如：
  // authenticatedPage: Page
}

// 扩展基础测试
export const test = base.extend<MyFixtures>({})

// 导出 expect 以便在测试中使用
export { expect } from '@playwright/test'
