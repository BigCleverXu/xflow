import { test, expect } from '../fixtures'
import { WorkflowEditorPage } from '../pages/WorkflowEditor.page'

/**
 * 工作流编辑器 E2E 测试
 */
test.describe('工作流编辑器', () => {
  let workflowEditorPage: WorkflowEditorPage

  test.beforeEach(async ({ page }) => {
    workflowEditorPage = new WorkflowEditorPage(page)
    await workflowEditorPage.goto()
  })

  test('应该成功加载工作流列表页面', async ({ page }) => {
    // 验证页面 URL
    await expect(page).toHaveURL('/')

    // 验证页面加载完成
    await workflowEditorPage.waitForPageLoad()

    // 验证页面标题存在
    await expect(page).toHaveTitle(/test-node-red/i)
  })

  test('应该显示页面关键元素', async ({ page }) => {
    // 等待页面加载
    await workflowEditorPage.waitForPageLoad()

    // 验证页面主体内容可见
    await expect(page.locator('body')).toBeVisible()

    // 验证页面不包含错误信息
    const errorElements = page.locator('[role="alert"]')
    const errorCount = await errorElements.count()
    expect(errorCount).toBe(0)
  })

  test('页面应该响应式布局', async ({ page }) => {
    // 测试移动端视口
    await page.setViewportSize({ width: 375, height: 667 })
    await workflowEditorPage.waitForPageLoad()
    await expect(page.locator('body')).toBeVisible()

    // 测试桌面端视口
    await page.setViewportSize({ width: 1920, height: 1080 })
    await workflowEditorPage.waitForPageLoad()
    await expect(page.locator('body')).toBeVisible()
  })
})
