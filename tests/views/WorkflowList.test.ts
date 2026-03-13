import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import WorkflowList from '@/views/WorkflowList.vue'
import { workflowApi } from '@/api'
import type { Workflow } from '@/types/api/index'

const mockRouterPush = vi.fn()

vi.mock('@/api', () => ({
  workflowApi: {
    list: vi.fn(),
    create: vi.fn(),
    publish: vi.fn(),
    remove: vi.fn(),
    getExecutionInfoByInstanceId: vi.fn(),
  },
}))

vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: mockRouterPush,
  }),
  useRoute: () => ({
    params: {},
  }),
}))

vi.mock('vue-sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}))

const commonStubs = {
  Button: {
    template: '<button><slot /></button>',
    props: ['disabled', 'variant', 'size'],
  },
  Input: {
    template: '<input />',
    props: ['modelValue'],
  },
  Badge: {
    template: '<span :data-variant="variant"><slot /></span>',
    props: ['variant'],
  },
  Table: { template: '<table><slot /></table>' },
  TableHeader: { template: '<thead><slot /></thead>' },
  TableBody: { template: '<tbody><slot /></tbody>' },
  TableRow: { template: '<tr><slot /></tr>' },
  TableHead: { template: '<th><slot /></th>' },
  TableCell: { template: '<td><slot /></td>' },
  Dialog: {
    template: '<div><slot /></div>',
    props: ['open'],
  },
  DialogContent: { template: '<div><slot /></div>' },
  DialogHeader: { template: '<div><slot /></div>' },
  DialogTitle: { template: '<h2><slot /></h2>' },
  DialogDescription: { template: '<p><slot /></p>' },
  DialogFooter: { template: '<div><slot /></div>' },
  DialogTrigger: { template: '<div><slot /></div>' },
  AlertDialog: { template: '<div><slot /></div>' },
  AlertDialogContent: { template: '<div><slot /></div>' },
  AlertDialogHeader: { template: '<div><slot /></div>' },
  AlertDialogTitle: { template: '<h2><slot /></h2>' },
  AlertDialogDescription: { template: '<p><slot /></p>' },
  AlertDialogFooter: { template: '<div><slot /></div>' },
  AlertDialogAction: { template: '<button><slot /></button>' },
  AlertDialogCancel: { template: '<button><slot /></button>' },
  AlertDialogTrigger: { template: '<div><slot /></div>' },
  Textarea: { template: '<textarea></textarea>' },
  FormField: { template: '<div><slot /></div>' },
  FormItem: { template: '<div><slot /></div>' },
  FormLabel: { template: '<label><slot /></label>' },
  FormControl: { template: '<div><slot /></div>' },
  FormMessage: { template: '<span><slot /></span>' },
  Tooltip: { template: '<div><slot /></div>' },
  TooltipTrigger: { template: '<div><slot /></div>' },
  TooltipContent: { template: '<div><slot /></div>' },
  TooltipProvider: { template: '<div><slot /></div>' },
  ExecutionInfoDialog: {
    template: '<div></div>',
    props: ['open', 'instanceId', 'inputVariables', 'outputProperties'],
  },
}

describe('WorkflowList', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('工作流列表状态显示', () => {
    it('应正确显示草稿状态的工作流', async () => {
      const mockWorkflows: Workflow[] = [
        {
          id: 'workflow-1',
          name: 'Test Workflow 1',
          status: 'draft',
          currentVersion: 1,
          creatorId: 'user-1',
          creatorName: 'Test User',
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
      ]

      vi.mocked(workflowApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: mockWorkflows,
          total: 1,
        },
      })

      const wrapper = mount(WorkflowList, {
        global: {
          plugins: [createPinia()],
          stubs: commonStubs,
        },
      })

      await flushPromises()
      await wrapper.vm.$nextTick()

      const html = wrapper.html()
      expect(html).toContain('Test Workflow 1')
    })

    it('应正确显示已发布状态的工作流', async () => {
      const mockWorkflows: Workflow[] = [
        {
          id: 'workflow-1',
          name: 'Test Workflow 1',
          status: 'published',
          currentVersion: 2,
          creatorId: 'user-1',
          creatorName: 'Test User',
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
      ]

      vi.mocked(workflowApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: mockWorkflows,
          total: 1,
        },
      })

      const wrapper = mount(WorkflowList, {
        global: {
          plugins: [createPinia()],
          stubs: commonStubs,
        },
      })

      await flushPromises()
      await wrapper.vm.$nextTick()

      const html = wrapper.html()
      expect(html).toContain('Test Workflow 1')
    })

    it('应正确显示多个工作流的不同状态', async () => {
      const mockWorkflows: Workflow[] = [
        {
          id: 'workflow-1',
          name: 'Draft Workflow',
          status: 'draft',
          currentVersion: 1,
          creatorId: 'user-1',
          creatorName: 'User 1',
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
        {
          id: 'workflow-2',
          name: 'Published Workflow',
          status: 'published',
          currentVersion: 2,
          creatorId: 'user-2',
          creatorName: 'User 2',
          createdAt: '2024-01-02T00:00:00.000Z',
          updatedAt: '2024-01-02T00:00:00.000Z',
        },
      ]

      vi.mocked(workflowApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: mockWorkflows,
          total: 2,
        },
      })

      const wrapper = mount(WorkflowList, {
        global: {
          plugins: [createPinia()],
          stubs: commonStubs,
        },
      })

      await flushPromises()
      await wrapper.vm.$nextTick()

      const html = wrapper.html()
      expect(html).toContain('Draft Workflow')
      expect(html).toContain('Published Workflow')
    })

    it('草稿状态的工作流应显示发布按钮', async () => {
      const mockWorkflows: Workflow[] = [
        {
          id: 'workflow-1',
          name: 'Draft Workflow',
          status: 'draft',
          currentVersion: 1,
          creatorId: 'user-1',
          creatorName: 'User 1',
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
      ]

      vi.mocked(workflowApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: mockWorkflows,
          total: 1,
        },
      })

      const wrapper = mount(WorkflowList, {
        global: {
          plugins: [createPinia()],
          stubs: commonStubs,
        },
      })

      await flushPromises()
      await wrapper.vm.$nextTick()

      const html = wrapper.html()
      expect(html).toContain('发布')
    })

    it('已发布状态的工作流不应显示发布按钮', async () => {
      const mockWorkflows: Workflow[] = [
        {
          id: 'workflow-1',
          name: 'Published Workflow',
          status: 'published',
          currentVersion: 2,
          creatorId: 'user-1',
          creatorName: 'User 1',
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
      ]

      vi.mocked(workflowApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: mockWorkflows,
          total: 1,
        },
      })

      const wrapper = mount(WorkflowList, {
        global: {
          plugins: [createPinia()],
          stubs: commonStubs,
        },
      })

      await flushPromises()
      await wrapper.vm.$nextTick()

      const buttons = wrapper.findAll('button')
      const publishButton = buttons.find((btn) => btn.text().includes('发布'))
      expect(publishButton).toBeUndefined()
    })

    it('应正确显示工作流版本号', async () => {
      const mockWorkflows: Workflow[] = [
        {
          id: 'workflow-1',
          name: 'Test Workflow',
          status: 'published',
          currentVersion: 5,
          creatorId: 'user-1',
          creatorName: 'User 1',
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
      ]

      vi.mocked(workflowApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: mockWorkflows,
          total: 1,
        },
      })

      const wrapper = mount(WorkflowList, {
        global: {
          plugins: [createPinia()],
          stubs: commonStubs,
        },
      })

      await flushPromises()
      await wrapper.vm.$nextTick()

      const html = wrapper.html()
      expect(html).toContain('v5')
    })
  })

  describe('查看日志按钮', () => {
    it('应显示日志按钮 Tooltip 提示', async () => {
      const mockWorkflows: Workflow[] = [
        {
          id: 'workflow-1',
          name: 'Test Workflow',
          status: 'draft',
          currentVersion: 1,
          creatorId: 'user-1',
          creatorName: 'User 1',
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
      ]

      vi.mocked(workflowApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: mockWorkflows,
          total: 1,
        },
      })

      const wrapper = mount(WorkflowList, {
        global: {
          plugins: [createPinia()],
          stubs: commonStubs,
        },
      })

      await flushPromises()
      await wrapper.vm.$nextTick()

      const html = wrapper.html()
      expect(html).toContain('日志')
    })

    it('点击查看日志按钮应跳转到执行列表页面', async () => {
      const mockWorkflows: Workflow[] = [
        {
          id: 'workflow-1',
          name: 'Test Workflow',
          status: 'draft',
          currentVersion: 1,
          creatorId: 'user-1',
          creatorName: 'User 1',
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
      ]

      vi.mocked(workflowApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: mockWorkflows,
          total: 1,
        },
      })

      mockRouterPush.mockClear()

      const wrapper = mount(WorkflowList, {
        global: {
          plugins: [createPinia()],
          stubs: commonStubs,
        },
      })

      await flushPromises()
      await wrapper.vm.$nextTick()

      wrapper.vm.handleViewLogs('workflow-1')

      expect(mockRouterPush).toHaveBeenCalledWith({
        name: 'ExecutionList',
        params: { id: 'workflow-1' },
      })
    })
  })

  describe('搜索功能', () => {
    it('点击搜索按钮应触发搜索操作', async () => {
      const mockWorkflows: Workflow[] = [
        {
          id: 'workflow-1',
          name: 'Test Workflow',
          status: 'draft',
          currentVersion: 1,
          creatorId: 'user-1',
          creatorName: 'User 1',
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
      ]

      vi.mocked(workflowApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: mockWorkflows,
          total: 1,
        },
      })

      const wrapper = mount(WorkflowList, {
        global: {
          plugins: [createPinia()],
          stubs: commonStubs,
        },
      })

      await flushPromises()
      vi.clearAllMocks()

      wrapper.vm.searchName = 'test'
      wrapper.vm.handleSearch()

      await flushPromises()

      expect(workflowApi.list).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'test',
        }),
      )
    })

    it('搜索按钮在加载状态时应被禁用', async () => {
      const mockWorkflows: Workflow[] = []

      vi.mocked(workflowApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: mockWorkflows,
          total: 0,
        },
      })

      const wrapper = mount(WorkflowList, {
        global: {
          plugins: [createPinia()],
          stubs: commonStubs,
        },
      })

      await flushPromises()

      expect(wrapper.vm.loading).toBe(false)

      vi.mocked(workflowApi.list).mockImplementation(
        () =>
          new Promise((resolve) =>
            setTimeout(
              () =>
                resolve({
                  code: 0,
                  message: 'success',
                  data: { items: [], total: 0 },
                }),
              100,
            ),
          ),
      )

      wrapper.vm.handleSearch()

      expect(wrapper.vm.loading).toBe(true)

      await flushPromises()
      await new Promise((resolve) => setTimeout(resolve, 150))

      expect(wrapper.vm.loading).toBe(false)
    })

    it('搜索时应重置页码为第一页', async () => {
      const mockWorkflows: Workflow[] = []

      vi.mocked(workflowApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: mockWorkflows,
          total: 0,
        },
      })

      const wrapper = mount(WorkflowList, {
        global: {
          plugins: [createPinia()],
          stubs: commonStubs,
        },
      })

      await flushPromises()

      wrapper.vm.currentPage = 3
      wrapper.vm.handleSearch()

      expect(wrapper.vm.currentPage).toBe(1)
    })
  })

  describe('操作按钮 Tooltip', () => {
    it('操作按钮应包含 Tooltip 提示', async () => {
      const mockWorkflows: Workflow[] = [
        {
          id: 'workflow-1',
          name: 'Test Workflow',
          status: 'draft',
          currentVersion: 1,
          creatorId: 'user-1',
          creatorName: 'User 1',
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
      ]

      vi.mocked(workflowApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: mockWorkflows,
          total: 1,
        },
      })

      const wrapper = mount(WorkflowList, {
        global: {
          plugins: [createPinia()],
          stubs: commonStubs,
        },
      })

      await flushPromises()
      await wrapper.vm.$nextTick()

      const html = wrapper.html()
      expect(html).toContain('编辑')
      expect(html).toContain('日志')
      expect(html).toContain('查看执行信息')
      expect(html).toContain('删除')
    })
  })
})
