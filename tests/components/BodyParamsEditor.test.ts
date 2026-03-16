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
    it('应该渲染空状态提示', () => {
      const wrapper = mount(BodyParamsEditor, {
        props: defaultProps,
      })

      expect(wrapper.text()).toContain('暂无请求体参数')
      expect(wrapper.text()).toContain('点击上方按钮添加')
    })

    it('应该渲染表格当有参数时', () => {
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

      expect(wrapper.find('table').exists()).toBe(true)
      expect(wrapper.text()).toContain('键名')
      expect(wrapper.text()).toContain('值')
      expect(wrapper.text()).toContain('操作')
    })

    it('应该正确渲染多个参数行', () => {
      const params: BodyParamMapping[] = [
        {
          id: 'param-1',
          key: 'username',
          valueType: 'node',
          sourceNodeId: 'node-1',
        },
        {
          id: 'param-2',
          key: 'password',
          valueType: 'node',
          sourceNodeId: 'node-2',
        },
        {
          id: 'param-3',
          key: 'email',
          valueType: 'node',
          sourceNodeId: 'node-1',
        },
      ]

      const wrapper = mount(BodyParamsEditor, {
        props: {
          ...defaultProps,
          modelValue: params,
        },
      })

      const rows = wrapper.findAll('tbody tr')
      expect(rows).toHaveLength(3)
    })
  })

  describe('参数添加功能', () => {
    it('应该显示添加参数按钮', () => {
      const wrapper = mount(BodyParamsEditor, {
        props: defaultProps,
      })

      const addButton = wrapper.find('button')
      expect(addButton.text()).toContain('添加参数')
    })

    it('点击添加按钮应该触发update:modelValue事件', async () => {
      const wrapper = mount(BodyParamsEditor, {
        props: defaultProps,
      })

      const addButton = wrapper.find('button')
      await addButton.trigger('click')

      const emitted = wrapper.emitted('update:modelValue') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0]).toHaveLength(1)
      expect(emitted[0][0][0].key).toBe('')
      expect(emitted[0][0][0].sourceNodeId).toBe('')
      expect(emitted[0][0][0].valueType).toBe('node')
    })
  })

  describe('参数删除功能', () => {
    it('应该显示删除按钮', () => {
      const params: BodyParamMapping[] = [
        {
          id: 'param-1',
          key: 'username',
          valueType: 'node',
          sourceNodeId: 'node-1',
        },
      ]

      const wrapper = mount(BodyParamsEditor, {
        props: {
          ...defaultProps,
          modelValue: params,
        },
      })

      const deleteButtons = wrapper.findAll('button').filter((btn) => {
        return btn.classes().some((c) => c.includes('hover:text-destructive'))
      })
      expect(deleteButtons.length).toBeGreaterThan(0)
    })

    it('点击删除按钮应该移除对应参数', async () => {
      const params: BodyParamMapping[] = [
        {
          id: 'param-1',
          key: 'username',
          valueType: 'node',
          sourceNodeId: 'node-1',
        },
        {
          id: 'param-2',
          key: 'password',
          valueType: 'node',
          sourceNodeId: 'node-2',
        },
      ]

      const wrapper = mount(BodyParamsEditor, {
        props: {
          ...defaultProps,
          modelValue: params,
        },
      })

      const deleteButtons = wrapper.findAll('button').filter((btn) => {
        return btn.classes().some((c) => c.includes('hover:text-destructive'))
      })

      await deleteButtons[0].trigger('click')

      const emitted = wrapper.emitted('update:modelValue') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0]).toHaveLength(1)
      expect(emitted[0][0][0].id).toBe('param-2')
    })
  })

  describe('Key输入功能', () => {
    it('应该显示Key输入框', () => {
      const params: BodyParamMapping[] = [
        {
          id: 'param-1',
          key: 'username',
          valueType: 'node',
          sourceNodeId: 'node-1',
        },
      ]

      const wrapper = mount(BodyParamsEditor, {
        props: {
          ...defaultProps,
          modelValue: params,
        },
      })

      const input = wrapper.find('input')
      expect(input.exists()).toBe(true)
      expect(input.element.value).toBe('username')
    })

    it('输入Key应该触发update:modelValue事件', async () => {
      const params: BodyParamMapping[] = [
        { id: 'param-1', key: '', valueType: 'node', sourceNodeId: 'node-1' },
      ]

      const wrapper = mount(BodyParamsEditor, {
        props: {
          ...defaultProps,
          modelValue: params,
        },
      })

      const input = wrapper.find('input')
      await input.setValue('newKey')

      const emitted = wrapper.emitted('update:modelValue') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0][0].key).toBe('newKey')
    })

    it('应该检测重复Key并显示警告', () => {
      const params: BodyParamMapping[] = [
        {
          id: 'param-1',
          key: 'username',
          valueType: 'node',
          sourceNodeId: 'node-1',
        },
        {
          id: 'param-2',
          key: 'username',
          valueType: 'node',
          sourceNodeId: 'node-2',
        },
      ]

      const wrapper = mount(BodyParamsEditor, {
        props: {
          ...defaultProps,
          modelValue: params,
        },
      })

      expect(wrapper.text()).toContain('参数名重复')
    })

    it('重复Key的输入框应该有错误样式', () => {
      const params: BodyParamMapping[] = [
        {
          id: 'param-1',
          key: 'username',
          valueType: 'node',
          sourceNodeId: 'node-1',
        },
        {
          id: 'param-2',
          key: 'username',
          valueType: 'node',
          sourceNodeId: 'node-2',
        },
      ]

      const wrapper = mount(BodyParamsEditor, {
        props: {
          ...defaultProps,
          modelValue: params,
        },
      })

      const inputs = wrapper.findAll('input')
      const duplicateInput = inputs.find((input) =>
        input.classes().some((c) => c.includes('ring-red')),
      )
      expect(duplicateInput).toBeDefined()
    })

    it('唯一Key不应该显示重复警告', () => {
      const params: BodyParamMapping[] = [
        {
          id: 'param-1',
          key: 'username',
          valueType: 'node',
          sourceNodeId: 'node-1',
        },
        {
          id: 'param-2',
          key: 'password',
          valueType: 'node',
          sourceNodeId: 'node-2',
        },
      ]

      const wrapper = mount(BodyParamsEditor, {
        props: {
          ...defaultProps,
          modelValue: params,
        },
      })

      expect(wrapper.text()).not.toContain('参数名重复')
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

  describe('值来源显示', () => {
    it('未选择值来源时应该显示提示文字', () => {
      const params: BodyParamMapping[] = [
        { id: 'param-1', key: 'username', valueType: 'node', sourceNodeId: '' },
      ]

      const wrapper = mount(BodyParamsEditor, {
        props: {
          ...defaultProps,
          modelValue: params,
        },
      })

      expect(wrapper.text()).toContain('选择值来源...')
    })

    it('已选择值来源时应该显示节点名称', () => {
      const params: BodyParamMapping[] = [
        {
          id: 'param-1',
          key: 'username',
          valueType: 'node',
          sourceNodeId: 'node-1',
        },
      ]

      const wrapper = mount(BodyParamsEditor, {
        props: {
          ...defaultProps,
          modelValue: params,
        },
      })

      expect(wrapper.text()).toContain('HTTP请求')
    })

    it('已选择字段路径时应该显示完整路径', () => {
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

      expect(wrapper.text()).toContain('HTTP请求.data')
    })
  })

  describe('模式切换功能', () => {
    it('应该显示模式切换按钮', () => {
      const params: BodyParamMapping[] = [
        { id: 'param-1', key: 'name', valueType: 'node', sourceNodeId: '' },
      ]
      const wrapper = mount(BodyParamsEditor, {
        props: {
          ...defaultProps,
          modelValue: params,
        },
      })
      expect(wrapper.find('button[title="切换到固定值"]').exists()).toBe(true)
    })

    it('点击切换按钮应该切换到固定值模式', async () => {
      const params: BodyParamMapping[] = [
        { id: 'param-1', key: 'name', valueType: 'node', sourceNodeId: '' },
      ]
      const wrapper = mount(BodyParamsEditor, {
        props: {
          ...defaultProps,
          modelValue: params,
        },
      })
      await wrapper.find('button[title="切换到固定值"]').trigger('click')
      expect(wrapper.emitted('update:modelValue')).toBeTruthy()
      const emittedParams = wrapper.emitted(
        'update:modelValue',
      )![0][0] as BodyParamMapping[]
      expect(emittedParams[0].valueType).toBe('fixed')
    })

    it('固定值模式下应该显示输入框', () => {
      const params: BodyParamMapping[] = [
        {
          id: 'param-1',
          key: 'name',
          valueType: 'fixed',
          fixedValue: 'test-value',
        },
      ]
      const wrapper = mount(BodyParamsEditor, {
        props: {
          ...defaultProps,
          modelValue: params,
        },
      })
      expect(wrapper.find('input[placeholder="选择值来源..."]').exists()).toBe(
        true,
      )
    })
  })

  describe('固定值输入功能', () => {
    it('输入固定值应该触发update:modelValue事件', async () => {
      const params: BodyParamMapping[] = [
        { id: 'param-1', key: 'name', valueType: 'fixed', fixedValue: '' },
      ]
      const wrapper = mount(BodyParamsEditor, {
        props: {
          ...defaultProps,
          modelValue: params,
        },
      })
      const input = wrapper.find('input[placeholder="选择值来源..."]')
      await input.setValue('my-fixed-value')
      expect(wrapper.emitted('update:modelValue')).toBeTruthy()
      const emittedParams = wrapper.emitted(
        'update:modelValue',
      )![0][0] as BodyParamMapping[]
      expect(emittedParams[0].fixedValue).toBe('my-fixed-value')
    })

    it('固定值模式下空值应该验证失败', () => {
      const params: BodyParamMapping[] = [
        { id: 'param-1', key: 'name', valueType: 'fixed', fixedValue: '' },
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
        result.errors.some((e: string) => e.includes('请输入固定值')),
      ).toBe(true)
    })

    it('固定值模式下有值应该验证通过', () => {
      const params: BodyParamMapping[] = [
        { id: 'param-1', key: 'name', valueType: 'fixed', fixedValue: 'test' },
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
    })
  })
})
