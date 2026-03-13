import { Page, Locator } from '@playwright/test'

/**
 * 工作流编辑器页面对象模型
 * 封装页面元素定位和操作方法
 */
export class WorkflowEditorPage {
  readonly page: Page

  // 页面元素定位器
  readonly workflowListTitle: Locator
  readonly createWorkflowButton: Locator
  readonly workflowCanvas: Locator

  constructor(page: Page) {
    this.page = page

    // 初始化元素定位器
    this.workflowListTitle = page.locator('h1, h2').filter({
      hasText: /工作流|workflow/i,
    })
    this.createWorkflowButton = page.getByRole('button', {
      name: /创建|新建|create/i,
    })
    this.workflowCanvas = page.locator('[data-testid="workflow-canvas"]')
  }

  /**
   * 导航到工作流列表页面
   */
  async goto() {
    await this.page.goto('/')
  }

  /**
   * 创建新工作流
   */
  async createNewWorkflow() {
    await this.createWorkflowButton.click()
  }

  /**
   * 等待页面加载完成
   */
  async waitForPageLoad() {
    await this.page.waitForLoadState('networkidle')
  }
}
