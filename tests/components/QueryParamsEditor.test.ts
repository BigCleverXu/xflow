import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { ref } from 'vue'
import QueryParamsEditor from '@/components/http-params/QueryParamsEditor.vue'
import type { QueryParamMapping } from '@/types/model/node'

vi.mock('@/composables/useUpstreamNodes', () => ({
  useUpstreamNodes: () => ({
    upstreamNodes: ref([]),
  }),
  buildCascaderOptions: () => [],
}))

const mockLf = {
  getGraphData: () => ({ nodes: [], edges: [] }),
}

const defaultProps = {
  modelValue: [] as QueryParamMapping[],
  lf: mockLf,
  nodeId: 'test-node',
}

describe('QueryParamsEditor', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('初始渲染', () => {
    it('当参数列表为空时应显示空状态提示', () => {
      const wrapper = mount(QueryParamsEditor, {
        props: defaultProps,
      })

      expect(wrapper.text()).toContain('暂无请求参数，点击上方按钮添加')
    })

    it('当有参数时应显示表格', () => {
      const params: QueryParamMapping[] = [
        {
          id: 'param-1',
          key: 'page',
          valueType: 'fixed',
          fixedValue: '1',
        },
      ]

      const wrapper = mount(QueryParamsEditor, {
        props: {
          ...defaultProps,
          modelValue: params,
        },
      })

      expect(wrapper.find('table').exists()).toBe(true)
      expect(wrapper.find('input').exists()).toBe(true)
    })
  })

  describe('添加参数功能', () => {
    it('点击添加按钮应添加新参数行', async () => {
      const wrapper = mount(QueryParamsEditor, {
        props: defaultProps,
      })

      const addButton = wrapper.find('button')
      await addButton.trigger('click')

      expect(wrapper.emitted('update:modelValue')).toBeTruthy()
      const emittedParams = wrapper.emitted(
        'update:modelValue',
      )![0][0] as QueryParamMapping[]
      expect(emittedParams).toHaveLength(1)
      expect(emittedParams[0].key).toBe('')
      expect(emittedParams[0].valueType).toBe('fixed')
    })
  })

  describe('删除参数功能', () => {
    it('点击删除按钮应移除对应参数', async () => {
      const params: QueryParamMapping[] = [
        {
          id: 'param-1',
          key: 'page',
          valueType: 'fixed',
          fixedValue: '1',
        },
        {
          id: 'param-2',
          key: 'size',
          valueType: 'fixed',
          fixedValue: '10',
        },
      ]

      const wrapper = mount(QueryParamsEditor, {
        props: {
          ...defaultProps,
          modelValue: params,
        },
      })

      const deleteButtons = wrapper
        .findAll('button')
        .filter((btn) => btn.find('svg').exists())

      const deleteButton = deleteButtons.find((btn) =>
        btn.classes().some((c) => c.includes('hover:text-destructive')),
      )

      if (deleteButton) {
        await deleteButton.trigger('click')
        expect(wrapper.emitted('update:modelValue')).toBeTruthy()
        const emittedParams = wrapper.emitted(
          'update:modelValue',
        )![0][0] as QueryParamMapping[]
        expect(emittedParams).toHaveLength(1)
        expect(emittedParams[0].key).toBe('size')
      }
    })
  })

  describe('参数名称验证', () => {
    it('参数名称为空时应显示错误提示', async () => {
      const params: QueryParamMapping[] = [
        {
          id: 'param-1',
          key: '',
          valueType: 'fixed',
          fixedValue: 'value',
        },
      ]

      const wrapper = mount(QueryParamsEditor, {
        props: {
          ...defaultProps,
          modelValue: params,
        },
      })

      expect(wrapper.text()).toContain('参数key不能为空')
    })

    it('参数名称重复时应显示错误提示', async () => {
      const params: QueryParamMapping[] = [
        {
          id: 'param-1',
          key: 'page',
          valueType: 'fixed',
          fixedValue: '1',
        },
        {
          id: 'param-2',
          key: 'page',
          valueType: 'fixed',
          fixedValue: '2',
        },
      ]

      const wrapper = mount(QueryParamsEditor, {
        props: {
          ...defaultProps,
          modelValue: params,
        },
      })

      expect(wrapper.text()).toContain('参数名重复')
    })

    it('参数名称格式不正确时应显示错误提示', async () => {
      const params: QueryParamMapping[] = [
        {
          id: 'param-1',
          key: '123invalid',
          valueType: 'fixed',
          fixedValue: 'value',
        },
      ]

      const wrapper = mount(QueryParamsEditor, {
        props: {
          ...defaultProps,
          modelValue: params,
        },
      })

      expect(wrapper.text()).toContain('只能以字母或下划线开头')
    })
  })

  describe('参数值更新', () => {
    it('更新参数名称应触发update:modelValue事件', async () => {
      const params: QueryParamMapping[] = [
        {
          id: 'param-1',
          key: '',
          valueType: 'fixed',
          fixedValue: 'value',
        },
      ]

      const wrapper = mount(QueryParamsEditor, {
        props: {
          ...defaultProps,
          modelValue: params,
        },
      })

      const input = wrapper.find('input')
      await input.setValue('newKey')

      expect(wrapper.emitted('update:modelValue')).toBeTruthy()
      const emittedParams = wrapper.emitted(
        'update:modelValue',
      )![0][0] as QueryParamMapping[]
      expect(emittedParams[0].key).toBe('newKey')
    })
  })
})
