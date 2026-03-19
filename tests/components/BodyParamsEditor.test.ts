import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { ref } from 'vue'
import BodyParamsEditor from '@/components/http-params/BodyParamsEditor.vue'
import type { BodyParamMapping } from '@/types/model/node'

vi.mock('@/composables/useUpstreamNodes', () => ({
  useUpstreamNodes: () => ({
    upstreamNodes: ref([
      {
        id: 'node-1',
        label: 'HTTP请求',
        type: 'http-node',
        outputType: 'object',
      },
      { id: 'node-2', label: '函数节点', type: 'function', outputType: 'any' },
    ]),
  }),
  buildCascaderOptions: () => [
    {
      value: 'node-1',
      label: 'HTTP请求',
      dataType: 'object',
      children: [
        { value: '', label: '整个节点输出', dataType: 'object' },
        { value: 'data', label: 'data', dataType: 'string' },
      ],
    },
    {
      value: 'node-2',
      label: '函数节点',
      dataType: 'any',
      children: [{ value: '', label: '整个节点输出', dataType: 'any' }],
    },
  ],
}))

const mockLf = {
  getGraphData: () => ({ nodes: [], edges: [] }),
}

const defaultProps = {
  modelValue: [] as BodyParamMapping[],
  lf: mockLf,
  nodeId: 'test-node',
}

describe('BodyParamsEditor', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('组件渲染', () => {
    it('默认应该显示JSON编辑器', () => {
      const wrapper = mount(BodyParamsEditor, {
        props: defaultProps,
      })

      expect(wrapper.text()).toContain('提示：使用JSON编辑器直接编辑请求体内容')
      expect(wrapper.text()).toContain('支持引用上游节点')
    })

    it('默认内容类型应该是JSON', () => {
      const wrapper = mount(BodyParamsEditor, {
        props: defaultProps,
      })

      expect(wrapper.text()).toContain('application/json')
    })
  })

  describe('验证功能', () => {
    it('未选择Value来源应该验证失败', () => {
      const params: BodyParamMapping[] = [
        { id: 'param-1', key: 'username', valueType: 'node', sourceNodeId: '' },
      ]

      const wrapper = mount(BodyParamsEditor, {
        props: {
          ...defaultProps,
          modelValue: params,
        },
      })

      const vm = wrapper.vm as any
      const result = vm.validate()

      expect(result.valid).toBe(false)
      expect(
        result.errors.some((e: string) => e.includes('请选择值来源')),
      ).toBe(true)
    })

    it('有效参数应该验证通过', () => {
      const params: BodyParamMapping[] = [
        {
          id: 'param-1',
          key: 'username',
          valueType: 'node',
          sourceNodeId: 'node-1',
          sourceFieldPath: 'data',
        },
      ]

      const wrapper = mount(BodyParamsEditor, {
        props: {
          ...defaultProps,
          modelValue: params,
        },
      })

      const vm = wrapper.vm as any
      const result = vm.validate()

      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('多个错误应该全部返回', () => {
      const params: BodyParamMapping[] = [
        { id: 'param-1', key: 'test1', valueType: 'node', sourceNodeId: '' },
        { id: 'param-2', key: 'test2', valueType: 'node', sourceNodeId: '' },
      ]

      const wrapper = mount(BodyParamsEditor, {
        props: {
          ...defaultProps,
          modelValue: params,
        },
      })

      const vm = wrapper.vm as any
      const result = vm.validate()

      expect(result.valid).toBe(false)
      expect(result.errors.length).toBe(2)
    })

    it('空参数列表应该验证通过', () => {
      const wrapper = mount(BodyParamsEditor, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      const result = vm.validate()

      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })
  })

  describe('JSON编辑功能', () => {
    it('应该有JSON编辑器提示信息', () => {
      const wrapper = mount(BodyParamsEditor, {
        props: defaultProps,
      })

      expect(wrapper.text()).toContain('提示：使用JSON编辑器直接编辑请求体内容')
      expect(wrapper.text()).toContain('支持引用上游节点')
    })
  })

  describe('静态功能', () => {
    it('应该正确定义组件接口', () => {
      const wrapper = mount(BodyParamsEditor, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      expect(typeof vm.validate).toBe('function')
    })
  })
})
