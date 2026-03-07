import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import WorkflowList from '@/views/WorkflowList.vue'
import { workflowApi } from '@/api'
import type { Workflow } from '@/types/api/index'

vi.mock('@/api', () => ({
  workflowApi: {
    list: vi.fn(),
    create: vi.fn(),
    publish: vi.fn(),
    remove: vi.fn()
  }
}))

vi.mock('vue-router', () => ({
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
          updatedAt: '2024-01-01T00:00:00.000Z'
        }
      ]

      vi.mocked(workflowApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: mockWorkflows,
          total: 1
        }
      })

      const wrapper = mount(WorkflowList, {
        global: {
          plugins: [createPinia()],
          stubs: {
            Button: {
              template: '<button><slot /></button>',
              props: ['disabled', 'variant', 'size']
            },
            Input: {
              template: '<input />',
              props: ['modelValue']
            },
            Badge: {
              template: '<span :data-variant="variant"><slot /></span>',
              props: ['variant']
            },
            Table: { template: '<table><slot /></table>' },
            TableHeader: { template: '<thead><slot /></thead>' },
            TableBody: { template: '<tbody><slot /></tbody>' },
            TableRow: { template: '<tr><slot /></tr>' },
            TableHead: { template: '<th><slot /></th>' },
            TableCell: { template: '<td><slot /></td>' },
            Select: { template: '<select><slot /></select>' },
            SelectContent: { template: '<div><slot /></div>' },
            SelectItem: { template: '<option><slot /></option>' },
            SelectTrigger: { template: '<div><slot /></div>' },
            SelectValue: { template: '<span><slot /></span>' },
            Dialog: {
              template: '<div><slot /></div>',
              props: ['open']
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
            FormMessage: { template: '<span><slot /></span>' }
          }
        }
      })

      await flushPromises()
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as any
      const statusVariant = vm.getStatusBadgeVariant('draft')
      const statusText = vm.getStatusText('draft')

      expect(statusVariant).toBe('secondary')
      expect(statusText).toBe('草稿')

      const html = wrapper.html()
      expect(html).toContain('草稿')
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
          updatedAt: '2024-01-01T00:00:00.000Z'
        }
      ]

      vi.mocked(workflowApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: mockWorkflows,
          total: 1
        }
      })

      const wrapper = mount(WorkflowList, {
        global: {
          plugins: [createPinia()],
          stubs: {
            Button: {
              template: '<button><slot /></button>',
              props: ['disabled', 'variant', 'size']
            },
            Input: {
              template: '<input />',
              props: ['modelValue']
            },
            Badge: {
              template: '<span :data-variant="variant"><slot /></span>',
              props: ['variant']
            },
            Table: { template: '<table><slot /></table>' },
            TableHeader: { template: '<thead><slot /></thead>' },
            TableBody: { template: '<tbody><slot /></tbody>' },
            TableRow: { template: '<tr><slot /></tr>' },
            TableHead: { template: '<th><slot /></th>' },
            TableCell: { template: '<td><slot /></td>' },
            Select: { template: '<select><slot /></select>' },
            SelectContent: { template: '<div><slot /></div>' },
            SelectItem: { template: '<option><slot /></option>' },
            SelectTrigger: { template: '<div><slot /></div>' },
            SelectValue: { template: '<span><slot /></span>' },
            Dialog: {
              template: '<div><slot /></div>',
              props: ['open']
            },
            DialogContent: { template: '<div><slot /></div>' },
            DialogHeader: { template: '<div><slot /></div>' },
            DialogTitle: { template: '<h2><slot /></h2>' },
            DialogDescription: { template: '<p><slot /></p>' },
            DialogFooter: { template: '<div><slot /></div>' },
            DialogTrigger: { template: '<div><slot /></div>' },
            Textarea: { template: '<textarea></textarea>' },
            FormField: { template: '<div><slot /></div>' },
            FormItem: { template: '<div><slot /></div>' },
            FormLabel: { template: '<label><slot /></label>' },
            FormControl: { template: '<div><slot /></div>' },
            FormMessage: { template: '<span><slot /></span>' }
          }
        }
      })

      await flushPromises()
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as any
      const statusVariant = vm.getStatusBadgeVariant('published')
      const statusText = vm.getStatusText('published')

      expect(statusVariant).toBe('success')
      expect(statusText).toBe('已发布')

      const html = wrapper.html()
      expect(html).toContain('已发布')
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
          updatedAt: '2024-01-01T00:00:00.000Z'
        },
        {
          id: 'workflow-2',
          name: 'Published Workflow',
          status: 'published',
          currentVersion: 2,
          creatorId: 'user-2',
          creatorName: 'User 2',
          createdAt: '2024-01-02T00:00:00.000Z',
          updatedAt: '2024-01-02T00:00:00.000Z'
        }
      ]

      vi.mocked(workflowApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: mockWorkflows,
          total: 2
        }
      })

      const wrapper = mount(WorkflowList, {
        global: {
          plugins: [createPinia()],
          stubs: {
            Button: {
              template: '<button><slot /></button>',
              props: ['disabled', 'variant', 'size']
            },
            Input: {
              template: '<input />',
              props: ['modelValue']
            },
            Badge: {
              template: '<span :data-variant="variant"><slot /></span>',
              props: ['variant']
            },
            Table: { template: '<table><slot /></table>' },
            TableHeader: { template: '<thead><slot /></thead>' },
            TableBody: { template: '<tbody><slot /></tbody>' },
            TableRow: { template: '<tr><slot /></tr>' },
            TableHead: { template: '<th><slot /></th>' },
            TableCell: { template: '<td><slot /></td>' },
            Select: { template: '<select><slot /></select>' },
            SelectContent: { template: '<div><slot /></div>' },
            SelectItem: { template: '<option><slot /></option>' },
            SelectTrigger: { template: '<div><slot /></div>' },
            SelectValue: { template: '<span><slot /></span>' },
            Dialog: {
              template: '<div><slot /></div>',
              props: ['open']
            },
            DialogContent: { template: '<div><slot /></div>' },
            DialogHeader: { template: '<div><slot /></div>' },
            DialogTitle: { template: '<h2><slot /></h2>' },
            DialogDescription: { template: '<p><slot /></p>' },
            DialogFooter: { template: '<div><slot /></div>' },
            DialogTrigger: { template: '<div><slot /></div>' },
            Textarea: { template: '<textarea></textarea>' },
            FormField: { template: '<div><slot /></div>' },
            FormItem: { template: '<div><slot /></div>' },
            FormLabel: { template: '<label><slot /></label>' },
            FormControl: { template: '<div><slot /></div>' },
            FormMessage: { template: '<span><slot /></span>' }
          }
        }
      })

      await flushPromises()
      await wrapper.vm.$nextTick()

      const html = wrapper.html()
      expect(html).toContain('Draft Workflow')
      expect(html).toContain('Published Workflow')
      expect(html).toContain('草稿')
      expect(html).toContain('已发布')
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
          updatedAt: '2024-01-01T00:00:00.000Z'
        }
      ]

      vi.mocked(workflowApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: mockWorkflows,
          total: 1
        }
      })

      const wrapper = mount(WorkflowList, {
        global: {
          plugins: [createPinia()],
          stubs: {
            Button: {
              template: '<button><slot /></button>',
              props: ['disabled', 'variant', 'size']
            },
            Input: {
              template: '<input />',
              props: ['modelValue']
            },
            Badge: {
              template: '<span><slot /></span>',
              props: ['variant']
            },
            Table: { template: '<table><slot /></table>' },
            TableHeader: { template: '<thead><slot /></thead>' },
            TableBody: { template: '<tbody><slot /></tbody>' },
            TableRow: { template: '<tr><slot /></tr>' },
            TableHead: { template: '<th><slot /></th>' },
            TableCell: { template: '<td><slot /></td>' },
            Select: { template: '<select><slot /></select>' },
            SelectContent: { template: '<div><slot /></div>' },
            SelectItem: { template: '<option><slot /></option>' },
            SelectTrigger: { template: '<div><slot /></div>' },
            SelectValue: { template: '<span><slot /></span>' },
            Dialog: {
              template: '<div><slot /></div>',
              props: ['open']
            },
            DialogContent: { template: '<div><slot /></div>' },
            DialogHeader: { template: '<div><slot /></div>' },
            DialogTitle: { template: '<h2><slot /></h2>' },
            DialogDescription: { template: '<p><slot /></p>' },
            DialogFooter: { template: '<div><slot /></div>' },
            DialogTrigger: { template: '<div><slot /></div>' },
            Textarea: { template: '<textarea></textarea>' },
            FormField: { template: '<div><slot /></div>' },
            FormItem: { template: '<div><slot /></div>' },
            FormLabel: { template: '<label><slot /></label>' },
            FormControl: { template: '<div><slot /></div>' },
            FormMessage: { template: '<span><slot /></span>' },
            AlertDialog: { template: '<div><slot /></div>' },
            AlertDialogContent: { template: '<div><slot /></div>' },
            AlertDialogHeader: { template: '<div><slot /></div>' },
            AlertDialogTitle: { template: '<h2><slot /></h2>' },
            AlertDialogDescription: { template: '<p><slot /></p>' },
            AlertDialogFooter: { template: '<div><slot /></div>' },
            AlertDialogAction: { template: '<button><slot /></button>' },
            AlertDialogCancel: { template: '<button><slot /></button>' },
            AlertDialogTrigger: { template: '<div><slot /></div>' }
          }
        }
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
          updatedAt: '2024-01-01T00:00:00.000Z'
        }
      ]

      vi.mocked(workflowApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: mockWorkflows,
          total: 1
        }
      })

      const wrapper = mount(WorkflowList, {
        global: {
          plugins: [createPinia()],
          stubs: {
            Button: {
              template: '<button><slot /></button>',
              props: ['disabled', 'variant', 'size']
            },
            Input: {
              template: '<input />',
              props: ['modelValue']
            },
            Badge: {
              template: '<span><slot /></span>',
              props: ['variant']
            },
            Table: { template: '<table><slot /></table>' },
            TableHeader: { template: '<thead><slot /></thead>' },
            TableBody: { template: '<tbody><slot /></tbody>' },
            TableRow: { template: '<tr><slot /></tr>' },
            TableHead: { template: '<th><slot /></th>' },
            TableCell: { template: '<td><slot /></td>' },
            Select: { template: '<select><slot /></select>' },
            SelectContent: { template: '<div><slot /></div>' },
            SelectItem: { template: '<option><slot /></option>' },
            SelectTrigger: { template: '<div><slot /></div>' },
            SelectValue: { template: '<span><slot /></span>' },
            Dialog: {
              template: '<div><slot /></div>',
              props: ['open']
            },
            DialogContent: { template: '<div><slot /></div>' },
            DialogHeader: { template: '<div><slot /></div>' },
            DialogTitle: { template: '<h2><slot /></h2>' },
            DialogDescription: { template: '<p><slot /></p>' },
            DialogFooter: { template: '<div><slot /></div>' },
            DialogTrigger: { template: '<div><slot /></div>' },
            Textarea: { template: '<textarea></textarea>' },
            FormField: { template: '<div><slot /></div>' },
            FormItem: { template: '<div><slot /></div>' },
            FormLabel: { template: '<label><slot /></label>' },
            FormControl: { template: '<div><slot /></div>' },
            FormMessage: { template: '<span><slot /></span>' },
            AlertDialog: { template: '<div><slot /></div>' },
            AlertDialogContent: { template: '<div><slot /></div>' },
            AlertDialogHeader: { template: '<div><slot /></div>' },
            AlertDialogTitle: { template: '<h2><slot /></h2>' },
            AlertDialogDescription: { template: '<p><slot /></p>' },
            AlertDialogFooter: { template: '<div><slot /></div>' },
            AlertDialogAction: { template: '<button><slot /></button>' },
            AlertDialogCancel: { template: '<button><slot /></button>' },
            AlertDialogTrigger: { template: '<div><slot /></div>' }
          }
        }
      })

      await flushPromises()
      await wrapper.vm.$nextTick()

      const buttons = wrapper.findAll('button')
      const publishButton = buttons.find(btn => btn.text().includes('发布'))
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
          updatedAt: '2024-01-01T00:00:00.000Z'
        }
      ]

      vi.mocked(workflowApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: mockWorkflows,
          total: 1
        }
      })

      const wrapper = mount(WorkflowList, {
        global: {
          plugins: [createPinia()],
          stubs: {
            Button: {
              template: '<button><slot /></button>',
              props: ['disabled', 'variant', 'size']
            },
            Input: {
              template: '<input />',
              props: ['modelValue']
            },
            Badge: {
              template: '<span><slot /></span>',
              props: ['variant']
            },
            Table: { template: '<table><slot /></table>' },
            TableHeader: { template: '<thead><slot /></thead>' },
            TableBody: { template: '<tbody><slot /></tbody>' },
            TableRow: { template: '<tr><slot /></tr>' },
            TableHead: { template: '<th><slot /></th>' },
            TableCell: { template: '<td><slot /></td>' },
            Select: { template: '<select><slot /></select>' },
            SelectContent: { template: '<div><slot /></div>' },
            SelectItem: { template: '<option><slot /></option>' },
            SelectTrigger: { template: '<div><slot /></div>' },
            SelectValue: { template: '<span><slot /></span>' },
            Dialog: {
              template: '<div><slot /></div>',
              props: ['open']
            },
            DialogContent: { template: '<div><slot /></div>' },
            DialogHeader: { template: '<div><slot /></div>' },
            DialogTitle: { template: '<h2><slot /></h2>' },
            DialogDescription: { template: '<p><slot /></p>' },
            DialogFooter: { template: '<div><slot /></div>' },
            DialogTrigger: { template: '<div><slot /></div>' },
            Textarea: { template: '<textarea></textarea>' },
            FormField: { template: '<div><slot /></div>' },
            FormItem: { template: '<div><slot /></div>' },
            FormLabel: { template: '<label><slot /></label>' },
            FormControl: { template: '<div><slot /></div>' },
            FormMessage: { template: '<span><slot /></span>' }
          }
        }
      })

      await flushPromises()
      await wrapper.vm.$nextTick()

      const html = wrapper.html()
      expect(html).toContain('v5')
    })
  })
})
