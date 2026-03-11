import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import ExecutionList from '@/views/ExecutionList.vue'
import { workflowExecutionApi } from '@/api/workflow-execution'
import type { WorkflowExecution } from '@/types/api/index'

const mockRouterPush = vi.fn()

vi.mock('@/api/workflow-execution', () => ({
  workflowExecutionApi: {
    list: vi.fn()
  }
}))

vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: mockRouterPush
  }),
  useRoute: () => ({
    params: { id: 'workflow-1' }
  })
}))

vi.mock('vue-sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn()
  }
}))

const commonStubs = {
  Button: {
    template: '<button><slot /></button>',
    props: ['disabled', 'variant', 'size']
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
  Select: {
    template: '<select><slot /></select>',
    props: ['modelValue']
  },
  SelectTrigger: { template: '<div><slot /></div>' },
  SelectContent: { template: '<div><slot /></div>' },
  SelectItem: { template: '<option><slot /></option>' },
  SelectValue: { template: '<span><slot /></span>' }
}

describe('ExecutionList', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('执行列表显示', () => {
    it('应正确显示执行记录', async () => {
      const mockExecutions: WorkflowExecution[] = [
        {
          id: 'execution-1',
          workflowId: 'workflow-1',
          status: 'completed',
          versionNumber: 1,
          executorId: 'user-1',
          executorName: 'User 1',
          startTime: '2024-01-01T10:00:00.000Z',
          endTime: '2024-01-01T10:01:30.000Z',
          resultSummary: '执行成功'
        }
      ]

      vi.mocked(workflowExecutionApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: mockExecutions,
          total: 1,
          page: 1,
          limit: 10
        }
      })

      const wrapper = mount(ExecutionList, {
        global: {
          plugins: [createPinia()],
          stubs: commonStubs
        }
      })

      await flushPromises()
      await wrapper.vm.$nextTick()

      const html = wrapper.html()
      expect(html).toContain('User 1')
      expect(html).toContain('执行成功')
    })

    it('应正确显示执行时长', async () => {
      const mockExecutions: WorkflowExecution[] = [
        {
          id: 'execution-1',
          workflowId: 'workflow-1',
          status: 'completed',
          versionNumber: 1,
          executorId: 'user-1',
          executorName: 'User 1',
          startTime: '2024-01-01T10:00:00.000Z',
          endTime: '2024-01-01T10:01:30.000Z'
        }
      ]

      vi.mocked(workflowExecutionApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: mockExecutions,
          total: 1,
          page: 1,
          limit: 10
        }
      })

      const wrapper = mount(ExecutionList, {
        global: {
          plugins: [createPinia()],
          stubs: commonStubs
        }
      })

      await flushPromises()
      await wrapper.vm.$nextTick()

      const duration = wrapper.vm.formatDuration(mockExecutions[0])
      expect(duration).toContain('1分')
      expect(duration).toContain('30秒')
    })

    it('应正确计算小时级执行时长', async () => {
      const execution: WorkflowExecution = {
        id: 'execution-1',
        workflowId: 'workflow-1',
        status: 'completed',
        versionNumber: 1,
        executorId: 'user-1',
        executorName: 'User 1',
        startTime: '2024-01-01T10:00:00.000Z',
        endTime: '2024-01-01T11:30:45.000Z'
      }

      vi.mocked(workflowExecutionApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: [execution],
          total: 1,
          page: 1,
          limit: 10
        }
      })

      const wrapper = mount(ExecutionList, {
        global: {
          plugins: [createPinia()],
          stubs: commonStubs
        }
      })

      await flushPromises()

      const duration = wrapper.vm.formatDuration(execution)
      expect(duration).toContain('1小时')
      expect(duration).toContain('30分')
      expect(duration).toContain('45秒')
    })
  })

  describe('分页功能', () => {
    it('当记录数超过每页数量时应显示分页控件', async () => {
      const mockExecutions: WorkflowExecution[] = Array.from({ length: 10 }, (_, i) => ({
        id: `execution-${i}`,
        workflowId: 'workflow-1',
        status: 'completed' as const,
        versionNumber: 1,
        executorId: 'user-1',
        executorName: `User ${i}`,
        startTime: '2024-01-01T10:00:00.000Z',
        endTime: '2024-01-01T10:01:30.000Z'
      }))

      vi.mocked(workflowExecutionApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: mockExecutions,
          total: 25,
          page: 1,
          limit: 10
        }
      })

      const wrapper = mount(ExecutionList, {
        global: {
          plugins: [createPinia()],
          stubs: commonStubs
        }
      })

      await flushPromises()
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.totalPages).toBe(3)
    })

    it('点击页码应触发数据重新加载', async () => {
      const mockExecutions: WorkflowExecution[] = []

      vi.mocked(workflowExecutionApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: mockExecutions,
          total: 25,
          page: 1,
          limit: 10
        }
      })

      const wrapper = mount(ExecutionList, {
        global: {
          plugins: [createPinia()],
          stubs: commonStubs
        }
      })

      await flushPromises()

      wrapper.vm.handlePageChange(2)

      expect(workflowExecutionApi.list).toHaveBeenCalledWith(
        expect.objectContaining({ page: 2 })
      )
    })
  })

  describe('点击执行记录', () => {
    it('点击执行记录应跳转到执行详情页面', async () => {
      const mockExecutions: WorkflowExecution[] = [
        {
          id: 'execution-1',
          workflowId: 'workflow-1',
          status: 'completed',
          versionNumber: 1,
          executorId: 'user-1',
          executorName: 'User 1',
          startTime: '2024-01-01T10:00:00.000Z',
          endTime: '2024-01-01T10:01:30.000Z'
        }
      ]

      vi.mocked(workflowExecutionApi.list).mockResolvedValue({
        code: 0,
        message: 'success',
        data: {
          items: mockExecutions,
          total: 1,
          page: 1,
          limit: 10
        }
      })

      mockRouterPush.mockClear()

      const wrapper = mount(ExecutionList, {
        global: {
          plugins: [createPinia()],
          stubs: commonStubs
        }
      })

      await flushPromises()

      wrapper.vm.handleRowClick(mockExecutions[0])

      expect(mockRouterPush).toHaveBeenCalledWith({
        name: 'ExecutionDetail',
        params: { id: 'execution-1' }
      })
    })
  })
})
