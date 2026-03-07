import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import WorkflowEditor from '@/views/WorkflowEditor.vue'
import { workflowApi } from '@/api/workflow'
import { workflowSnapshotApi } from '@/api/workflow-snapshot'
import { workflowVersionApi } from '@/api/workflow-version'

vi.mock('@/api/workflow')
vi.mock('@/api/workflow-snapshot')
vi.mock('@/api/workflow-version')
vi.mock('vue-router', () => ({
  useRoute: () => ({
    params: { id: 'test-workflow-id' }
  }),
  useRouter: () => ({
    push: vi.fn()
  })
}))

vi.mock('vue-sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn()
  }
}))

describe('WorkflowEditor', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('发布按钮渲染', () => {
    it('草稿状态工作流应显示发布按钮', async () => {
      const mockWorkflow = {
        id: 'test-workflow-id',
        name: 'Test Workflow',
        status: 'draft',
        currentVersion: 1,
        creatorId: 'user-id',
        creatorName: 'Test User',
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z'
      }

      vi.mocked(workflowApi.getById).mockResolvedValue({
        code: 0,
        message: 'success',
        data: mockWorkflow
      })

      vi.mocked(workflowVersionApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: []
      })

      const wrapper = mount(WorkflowEditor, {
        global: {
          plugins: [createPinia()],
          stubs: {
            FlowEditor: true,
            NodeConfig: true,
            Button: {
              template: '<button><slot /></button>',
              props: ['disabled', 'variant', 'size']
            },
            Badge: {
              template: '<span><slot /></span>',
              props: ['variant']
            },
            Select: {
              template: '<select><slot /></select>'
            },
            SelectContent: { template: '<div><slot /></div>' },
            SelectItem: { template: '<option><slot /></option>' },
            SelectTrigger: { template: '<div><slot /></div>' },
            SelectValue: { template: '<span><slot /></span>' }
          }
        }
      })

      await flushPromises()
      await wrapper.vm.$nextTick()

      const html = wrapper.html()
      expect(html).toContain('发布')
    })

    it('已发布状态工作流不应显示发布按钮', async () => {
      const mockWorkflow = {
        id: 'test-workflow-id',
        name: 'Test Workflow',
        status: 'published',
        currentVersion: 1,
        creatorId: 'user-id',
        creatorName: 'Test User',
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z'
      }

      vi.mocked(workflowApi.getById).mockResolvedValue({
        code: 0,
        message: 'success',
        data: mockWorkflow
      })

      vi.mocked(workflowVersionApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: []
      })

      const wrapper = mount(WorkflowEditor, {
        global: {
          plugins: [createPinia()],
          stubs: {
            FlowEditor: true,
            NodeConfig: true,
            Button: {
              template: '<button><slot /></button>',
              props: ['disabled', 'variant', 'size']
            },
            Badge: {
              template: '<span><slot /></span>',
              props: ['variant']
            },
            Select: {
              template: '<select><slot /></select>'
            },
            SelectContent: { template: '<div><slot /></div>' },
            SelectItem: { template: '<option><slot /></option>' },
            SelectTrigger: { template: '<div><slot /></div>' },
            SelectValue: { template: '<span><slot /></span>' }
          }
        }
      })

      await flushPromises()
      await wrapper.vm.$nextTick()

      const buttons = wrapper.findAll('button')
      const publishButton = buttons.find(btn => btn.text().includes('发布'))
      expect(publishButton).toBeUndefined()
    })
  })

  describe('handleSave 函数', () => {
    it('保存时应调用 saveDraft API 而非创建版本', async () => {
      const mockWorkflow = {
        id: 'test-workflow-id',
        name: 'Test Workflow',
        status: 'draft',
        currentVersion: 1,
        creatorId: 'user-id',
        creatorName: 'Test User',
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z'
      }

      vi.mocked(workflowApi.getById).mockResolvedValue({
        code: 0,
        message: 'success',
        data: mockWorkflow
      })

      vi.mocked(workflowVersionApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: []
      })

      vi.mocked(workflowSnapshotApi.saveDraft).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          id: 'snapshot-id',
          workflowId: 'test-workflow-id',
          definition: { nodes: [], edges: [] },
          createdAt: '2024-01-01T00:00:00.000Z'
        }
      })

      const wrapper = mount(WorkflowEditor, {
        global: {
          plugins: [createPinia()],
          stubs: {
            FlowEditor: true,
            NodeConfig: true,
            Button: {
              template: '<button><slot /></button>',
              props: ['disabled', 'variant', 'size']
            },
            Badge: {
              template: '<span><slot /></span>',
              props: ['variant']
            },
            Select: true,
            SelectContent: true,
            SelectItem: true,
            SelectTrigger: true,
            SelectValue: true
          }
        }
      })

      await flushPromises()

      const vm = wrapper.vm as any
      vm.lfInstance = {
        getGraphData: vi.fn().mockReturnValue({ nodes: [], edges: [] })
      }

      await vm.handleSave()
      await flushPromises()

      expect(workflowSnapshotApi.saveDraft).toHaveBeenCalledWith(
        'test-workflow-id',
        { nodes: [], edges: [] }
      )
      expect(workflowVersionApi.create).not.toHaveBeenCalled()
    })
  })

  describe('handlePublish 函数', () => {
    it('发布时应先保存草稿再调用发布接口', async () => {
      const mockWorkflow = {
        id: 'test-workflow-id',
        name: 'Test Workflow',
        status: 'draft',
        currentVersion: 1,
        creatorId: 'user-id',
        creatorName: 'Test User',
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z'
      }

      const publishedWorkflow = {
        ...mockWorkflow,
        status: 'published',
        currentVersion: 2
      }

      vi.mocked(workflowApi.getById).mockResolvedValue({
        code: 0,
        message: 'success',
        data: mockWorkflow
      })

      vi.mocked(workflowVersionApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: []
      })

      vi.mocked(workflowSnapshotApi.saveDraft).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          id: 'snapshot-id',
          workflowId: 'test-workflow-id',
          definition: { nodes: [], edges: [] },
          createdAt: '2024-01-01T00:00:00.000Z'
        }
      })

      vi.mocked(workflowApi.publish).mockResolvedValue({
        code: 0,
        message: 'success',
        data: publishedWorkflow
      })

      const wrapper = mount(WorkflowEditor, {
        global: {
          plugins: [createPinia()],
          stubs: {
            FlowEditor: true,
            NodeConfig: true,
            Button: {
              template: '<button><slot /></button>',
              props: ['disabled', 'variant', 'size']
            },
            Badge: {
              template: '<span><slot /></span>',
              props: ['variant']
            },
            Select: true,
            SelectContent: true,
            SelectItem: true,
            SelectTrigger: true,
            SelectValue: true
          }
        }
      })

      await flushPromises()

      const vm = wrapper.vm as any
      vm.lfInstance = {
        getGraphData: vi.fn().mockReturnValue({ nodes: [], edges: [] })
      }

      await vm.handlePublish()
      await flushPromises()

      expect(workflowSnapshotApi.saveDraft).toHaveBeenCalledWith(
        'test-workflow-id',
        { nodes: [], edges: [] }
      )
      expect(workflowApi.publish).toHaveBeenCalledWith(
        'test-workflow-id',
        expect.objectContaining({
          userId: expect.any(String),
          userName: expect.any(String)
        })
      )
    })

    it('发布成功后应更新工作流状态和版本号', async () => {
      const mockWorkflow = {
        id: 'test-workflow-id',
        name: 'Test Workflow',
        status: 'draft',
        currentVersion: 1,
        creatorId: 'user-id',
        creatorName: 'Test User',
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z'
      }

      const publishedWorkflow = {
        ...mockWorkflow,
        status: 'published',
        currentVersion: 2
      }

      vi.mocked(workflowApi.getById).mockResolvedValue({
        code: 0,
        message: 'success',
        data: mockWorkflow
      })

      vi.mocked(workflowVersionApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: []
      })

      vi.mocked(workflowSnapshotApi.saveDraft).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          id: 'snapshot-id',
          workflowId: 'test-workflow-id',
          definition: { nodes: [], edges: [] },
          createdAt: '2024-01-01T00:00:00.000Z'
        }
      })

      vi.mocked(workflowApi.publish).mockResolvedValue({
        code: 0,
        message: 'success',
        data: publishedWorkflow
      })

      const wrapper = mount(WorkflowEditor, {
        global: {
          plugins: [createPinia()],
          stubs: {
            FlowEditor: true,
            NodeConfig: true,
            Button: {
              template: '<button><slot /></button>',
              props: ['disabled', 'variant', 'size']
            },
            Badge: {
              template: '<span><slot /></span>',
              props: ['variant']
            },
            Select: true,
            SelectContent: true,
            SelectItem: true,
            SelectTrigger: true,
            SelectValue: true
          }
        }
      })

      await flushPromises()

      const vm = wrapper.vm as any
      vm.lfInstance = {
        getGraphData: vi.fn().mockReturnValue({ nodes: [], edges: [] })
      }

      await vm.handlePublish()
      await flushPromises()

      expect(vm.workflow.status).toBe('published')
      expect(vm.workflow.currentVersion).toBe(2)
    })
  })
})
