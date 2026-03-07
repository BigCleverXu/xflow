import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import WorkflowEditor from '@/views/WorkflowEditor.vue'
import { workflowApi } from '@/api/workflow'
import { workflowSnapshotApi } from '@/api/workflow-snapshot'
import { workflowVersionApi } from '@/api/workflow-version'
import type { WorkflowVersion } from '@/types/api/index'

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

      expect(workflowSnapshotApi.saveDraft).toHaveBeenCalledWith('test-workflow-id', { nodes: [], edges: [] })
      expect(workflowVersionApi.create).not.toHaveBeenCalled()
    })
  })

  describe('版本下拉框状态显示', () => {
    it('版本下拉框应显示版本状态标识（草稿/已发布）', async () => {
      const mockWorkflow = {
        id: 'test-workflow-id',
        name: 'Test Workflow',
        status: 'draft',
        currentVersion: 2,
        creatorId: 'user-id',
        creatorName: 'Test User',
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z'
      }

      const mockVersions: WorkflowVersion[] = [
        {
          id: 'version-1',
          workflowId: 'test-workflow-id',
          versionNumber: 1,
          status: 'published',
          createdAt: '2024-01-01T00:00:00.000Z'
        },
        {
          id: 'version-2',
          workflowId: 'test-workflow-id',
          versionNumber: 2,
          status: 'draft',
          createdAt: '2024-01-02T00:00:00.000Z'
        }
      ]

      vi.mocked(workflowApi.getById).mockResolvedValue({
        code: 0,
        message: 'success',
        data: mockWorkflow
      })

      vi.mocked(workflowVersionApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: mockVersions
      })

      vi.mocked(workflowVersionApi.getLatest).mockResolvedValue({
        code: 0,
        message: 'success',
        data: mockVersions[1]
      })

      vi.mocked(workflowSnapshotApi.getByVersionId).mockResolvedValue({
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
              template: '<span data-variant="variant"><slot /></span>',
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

      const vm = wrapper.vm as any
      expect(vm.sortedVersions).toHaveLength(2)

      const version1 = vm.sortedVersions.find((v: WorkflowVersion) => v.versionNumber === 1)
      const version2 = vm.sortedVersions.find((v: WorkflowVersion) => v.versionNumber === 2)

      expect(version1.status).toBe('published')
      expect(version2.status).toBe('draft')

      const status1 = vm.getVersionStatus(version1)
      const status2 = vm.getVersionStatus(version2)

      expect(status1.label).toBe('已发布')
      expect(status1.variant).toBe('success')
      expect(status2.label).toBe('草稿')
      expect(status2.variant).toBe('secondary')
    })

    it('版本下拉框应显示"最新"标识', async () => {
      const mockWorkflow = {
        id: 'test-workflow-id',
        name: 'Test Workflow',
        status: 'draft',
        currentVersion: 2,
        creatorId: 'user-id',
        creatorName: 'Test User',
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z'
      }

      const mockVersions: WorkflowVersion[] = [
        {
          id: 'version-1',
          workflowId: 'test-workflow-id',
          versionNumber: 1,
          status: 'published',
          createdAt: '2024-01-01T00:00:00.000Z'
        },
        {
          id: 'version-2',
          workflowId: 'test-workflow-id',
          versionNumber: 2,
          status: 'draft',
          createdAt: '2024-01-02T00:00:00.000Z'
        }
      ]

      vi.mocked(workflowApi.getById).mockResolvedValue({
        code: 0,
        message: 'success',
        data: mockWorkflow
      })

      vi.mocked(workflowVersionApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: mockVersions
      })

      vi.mocked(workflowVersionApi.getLatest).mockResolvedValue({
        code: 0,
        message: 'success',
        data: mockVersions[1]
      })

      vi.mocked(workflowSnapshotApi.getByVersionId).mockResolvedValue({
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
      expect(html).toContain('最新')
    })
  })

  describe('编辑权限控制', () => {
    it('草稿状态的工作流应可编辑（isReadOnly为false）', async () => {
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
      expect(vm.isReadOnly).toBe(false)
    })

    it('已发布状态的工作流应不可编辑（isReadOnly为true）', async () => {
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
      expect(vm.isReadOnly).toBe(true)
    })

    it('已发布工作流的保存按钮应被禁用', async () => {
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
              template: '<button :disabled="disabled"><slot /></button>',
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
      await wrapper.vm.$nextTick()

      const buttons = wrapper.findAll('button')
      const saveButton = buttons.find(btn => btn.text().includes('保存'))

      expect(saveButton).toBeDefined()
      expect(saveButton?.attributes('disabled')).toBeDefined()
    })

    it('已发布工作流应显示只读提示信息', async () => {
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
            Alert: {
              template: '<div><slot /></div>',
              props: ['variant']
            },
            AlertDescription: {
              template: '<div><slot /></div>'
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
      await wrapper.vm.$nextTick()

      const html = wrapper.html()
      expect(html).toContain('当前工作流已发布，无法编辑')
      expect(html).toContain('复制版本')
    })

    it('已发布工作流应显示"复制版本"按钮', async () => {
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
            Select: true,
            SelectContent: true,
            SelectItem: true,
            SelectTrigger: true,
            SelectValue: true
          }
        }
      })

      await flushPromises()
      await wrapper.vm.$nextTick()

      const html = wrapper.html()
      expect(html).toContain('复制版本')
    })
  })
})
