import { defineConfig, devices } from '@playwright/test'

/**
 * Playwright E2E 测试配置
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  // 测试目录
  testDir: './e2e/specs',

  // 完全并行运行测试
  fullyParallel: true,

  // CI 上失败时禁止 test.only
  forbidOnly: !!process.env.CI,

  // CI 上重试失败测试
  retries: process.env.CI ? 2 : 0,

  // CI 上限制并行工作进程
  workers: process.env.CI ? 1 : undefined,

  // 测试超时时间：30秒
  timeout: 30 * 1000,

  // 期望超时时间：5秒
  expect: {
    timeout: 5 * 1000
  },

  // 报告器配置
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['list']
  ],

  // 全局测试配置
  use: {
    // 基础 URL
    baseURL: 'http://localhost:5173',

    // 操作超时时间
    actionTimeout: 10 * 1000,

    // 收集失败测试的追踪信息
    trace: 'on-first-retry',

    // 失败时截图
    screenshot: 'only-on-failure',

    // 失败时录制视频
    video: 'retain-on-failure'
  },

  // 配置项目（浏览器）
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome']
      }
    }
  ],

  // 配置本地开发服务器
  webServer: {
    command: 'pnpm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000
  }
})
