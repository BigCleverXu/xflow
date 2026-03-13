import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { ref } from 'vue'
import ValueSourceSelector from '@/components/ValueSourceSelector.vue'

interface ValueSource {
  valueType: 'node' | 'fixed'
  sourceNodeId?: string
  sourceFieldPath?: string
  fixedValue?: string
}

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
        {
          value: 'headers',
          label: 'headers',
          dataType: 'object',
          children: [
            {
              value: 'content-type',
              label: 'content-type',
              dataType: 'string',
            },
          ],
        },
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
  modelValue: { valueType: 'node' } as ValueSource,
  lf: mockLf,
  nodeId: 'test-node',
}

describe('ValueSourceSelector', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('图标切换功能', () => {
    it('初始状态为节点属性模式，显示Link图标', () => {
      const wrapper = mount(ValueSourceSelector, {
        props: defaultProps,
      })

      const toggleButton = wrapper.find('button')
      expect(toggleButton.find('svg').exists()).toBe(true)
      expect(wrapper.text()).not.toContain('切换到节点属性')
    })

    it('点击切换按钮后切换为固定值模式，显示Edit图标', async () => {
      const wrapper = mount(ValueSourceSelector, {
        props: defaultProps,
      })

      const toggleButton = wrapper.find('button')
      await toggleButton.trigger('click')

      const emitted = wrapper.emitted('update:modelValue') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0].valueType).toBe('fixed')
    })

    it('再次点击切换回节点属性模式', async () => {
      const wrapper = mount(ValueSourceSelector, {
        props: {
          ...defaultProps,
          modelValue: { valueType: 'fixed', fixedValue: 'test' } as ValueSource,
        },
      })

      const toggleButton = wrapper.find('button')
      await toggleButton.trigger('click')

      const emitted = wrapper.emitted('update:modelValue') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0].valueType).toBe('node')
    })
  })

  describe('固定值输入功能', () => {
    it('固定值模式显示Input输入框', () => {
      const wrapper = mount(ValueSourceSelector, {
        props: {
          ...defaultProps,
          modelValue: { valueType: 'fixed', fixedValue: '' } as ValueSource,
        },
      })

      const input = wrapper.find('input')
      expect(input.exists()).toBe(true)
    })

    it('输入值后触发update:modelValue事件', async () => {
      const wrapper = mount(ValueSourceSelector, {
        props: {
          ...defaultProps,
          modelValue: { valueType: 'fixed', fixedValue: '' } as ValueSource,
        },
      })

      const input = wrapper.find('input')
      await input.setValue('my-value')

      const emitted = wrapper.emitted('update:modelValue') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0].fixedValue).toBe('my-value')
    })

    it('输入框显示正确的placeholder', () => {
      const wrapper = mount(ValueSourceSelector, {
        props: {
          ...defaultProps,
          modelValue: { valueType: 'fixed', fixedValue: '' } as ValueSource,
        },
      })

      const input = wrapper.find('input')
      expect(input.attributes('placeholder')).toBe('选择值来源...')
    })
  })

  describe('节点属性选择功能', () => {
    it('节点属性模式显示Popover选择器', () => {
      const wrapper = mount(ValueSourceSelector, {
        props: defaultProps,
      })

      expect(wrapper.findComponent({ name: 'Popover' }).exists()).toBe(true)
    })

    it('点击选择器打开Popover', async () => {
      const wrapper = mount(ValueSourceSelector, {
        props: defaultProps,
      })

      const popoverTrigger = wrapper.find('button[type="button"]:nth-child(2)')
      await popoverTrigger.trigger('click')

      const vm = wrapper.vm as any
      expect(vm.openPopover).toBe(true)
    })

    it('显示上游节点列表', async () => {
      const wrapper = mount(ValueSourceSelector, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      vm.openPopover = true
      await wrapper.vm.$nextTick()

      expect(vm.cascaderOptions).toHaveLength(2)
      expect(vm.cascaderOptions[0].label).toBe('HTTP请求')
      expect(vm.cascaderOptions[1].label).toBe('函数节点')
    })

    it('选择节点属性后触发update:modelValue事件', async () => {
      const wrapper = mount(ValueSourceSelector, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      vm.openPopover = true

      await wrapper.vm.$nextTick()

      const option = { value: 'node-1', label: 'HTTP请求', dataType: 'object' }
      vm.selectOption(option)

      const emitted = wrapper.emitted('update:modelValue') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0].sourceNodeId).toBe('node-1')
    })

    it('支持多级导航 - 进入子属性', async () => {
      const wrapper = mount(ValueSourceSelector, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      vm.openPopover = true

      await wrapper.vm.$nextTick()

      const parentOption = {
        value: 'node-1',
        label: 'HTTP请求',
        dataType: 'object',
        children: [{ value: 'data', label: 'data', dataType: 'string' }],
      }
      vm.handleOptionClick(parentOption)

      expect(vm.activePath).toContain('node-1')
    })

    it('支持多级导航 - 返回上一级', async () => {
      const wrapper = mount(ValueSourceSelector, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      vm.openPopover = true
      vm.activePath = ['node-1', 'data']

      await wrapper.vm.$nextTick()

      vm.goBack()

      expect(vm.activePath).toEqual(['node-1'])
    })
  })

  describe('清空选择功能', () => {
    it('已选择值时显示Unlink按钮', () => {
      const wrapper = mount(ValueSourceSelector, {
        props: {
          ...defaultProps,
          modelValue: {
            valueType: 'node',
            sourceNodeId: 'node-1',
          } as ValueSource,
        },
      })

      const unlinkButton = wrapper.find('button[title="取消链接"]')
      expect(unlinkButton.exists()).toBe(true)
    })

    it('点击Unlink按钮清空选择', async () => {
      const wrapper = mount(ValueSourceSelector, {
        props: {
          ...defaultProps,
          modelValue: {
            valueType: 'node',
            sourceNodeId: 'node-1',
          } as ValueSource,
        },
      })

      const unlinkButton = wrapper.find('button[title="取消链接"]')
      await unlinkButton.trigger('click')

      const emitted = wrapper.emitted('update:modelValue') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0].sourceNodeId).toBeUndefined()
    })

    it('清空后触发update:modelValue事件', async () => {
      const wrapper = mount(ValueSourceSelector, {
        props: {
          ...defaultProps,
          modelValue: {
            valueType: 'node',
            sourceNodeId: 'node-1',
          } as ValueSource,
        },
      })

      const vm = wrapper.vm as any
      vm.clearValueSource()

      const emitted = wrapper.emitted('update:modelValue') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0]).toEqual({
        valueType: 'node',
        sourceNodeId: undefined,
        sourceFieldPath: undefined,
        fixedValue: undefined,
      })
    })
  })

  describe('样式类', () => {
    it('固定值模式切换按钮：bg-blue-50 border-blue-300 text-blue-600', () => {
      const wrapper = mount(ValueSourceSelector, {
        props: {
          ...defaultProps,
          modelValue: { valueType: 'fixed', fixedValue: 'test' } as ValueSource,
        },
      })

      const toggleButton = wrapper.find('button')
      expect(toggleButton.classes()).toContain('bg-blue-50')
      expect(toggleButton.classes()).toContain('border-blue-300')
      expect(toggleButton.classes()).toContain('text-blue-600')
    })

    it('节点属性模式切换按钮：bg-transparent border-input text-muted-foreground', () => {
      const wrapper = mount(ValueSourceSelector, {
        props: defaultProps,
      })

      const toggleButton = wrapper.find('button')
      expect(toggleButton.classes()).toContain('bg-transparent')
      expect(toggleButton.classes()).toContain('border-input')
      expect(toggleButton.classes()).toContain('text-muted-foreground')
    })

    it('已选择值：border-blue-300 bg-blue-50/50 text-blue-700', () => {
      const wrapper = mount(ValueSourceSelector, {
        props: {
          ...defaultProps,
          modelValue: {
            valueType: 'node',
            sourceNodeId: 'node-1',
          } as ValueSource,
        },
      })

      const popoverTrigger = wrapper
        .findAll('button')
        .find((btn) => btn.classes().includes('w-full'))
      expect(popoverTrigger?.classes()).toContain('border-blue-300')
      expect(popoverTrigger?.classes()).toContain('bg-blue-50/50')
      expect(popoverTrigger?.classes()).toContain('text-blue-700')
    })
  })

  describe('禁用状态', () => {
    it('disabled为true时，切换按钮禁用', () => {
      const wrapper = mount(ValueSourceSelector, {
        props: {
          ...defaultProps,
          disabled: true,
        },
      })

      const toggleButton = wrapper.find('button')
      expect(toggleButton.attributes('disabled')).toBeDefined()
      expect(toggleButton.classes()).toContain('opacity-50')
      expect(toggleButton.classes()).toContain('cursor-not-allowed')
    })

    it('disabled为true时，选择器禁用', () => {
      const wrapper = mount(ValueSourceSelector, {
        props: {
          ...defaultProps,
          disabled: true,
        },
      })

      const popoverTrigger = wrapper
        .findAll('button')
        .find((btn) => btn.classes().includes('w-full'))
      expect(popoverTrigger?.attributes('disabled')).toBeDefined()
    })

    it('disabled为true时，输入框禁用', () => {
      const wrapper = mount(ValueSourceSelector, {
        props: {
          ...defaultProps,
          modelValue: { valueType: 'fixed', fixedValue: 'test' } as ValueSource,
          disabled: true,
        },
      })

      const input = wrapper.find('input')
      expect(input.attributes('disabled')).toBeDefined()
    })
  })

  describe('显示文本', () => {
    it('未选择值来源时显示placeholder', () => {
      const wrapper = mount(ValueSourceSelector, {
        props: defaultProps,
      })

      expect(wrapper.text()).toContain('选择值来源...')
    })

    it('已选择节点时显示节点名称', () => {
      const wrapper = mount(ValueSourceSelector, {
        props: {
          ...defaultProps,
          modelValue: {
            valueType: 'node',
            sourceNodeId: 'node-1',
          } as ValueSource,
        },
      })

      expect(wrapper.text()).toContain('HTTP请求')
    })

    it('已选择字段路径时显示完整路径', () => {
      const wrapper = mount(ValueSourceSelector, {
        props: {
          ...defaultProps,
          modelValue: {
            valueType: 'node',
            sourceNodeId: 'node-1',
            sourceFieldPath: 'data',
          } as ValueSource,
        },
      })

      expect(wrapper.text()).toContain('HTTP请求.data')
    })

    it('固定值模式显示固定值', () => {
      const wrapper = mount(ValueSourceSelector, {
        props: {
          ...defaultProps,
          modelValue: {
            valueType: 'fixed',
            fixedValue: 'my-value',
          } as ValueSource,
        },
      })

      const input = wrapper.find('input')
      expect(input.element.value).toBe('my-value')
    })
  })

  describe('Popover交互', () => {
    it('关闭Popover时重置activePath', async () => {
      const wrapper = mount(ValueSourceSelector, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      vm.openPopover = true
      vm.activePath = ['node-1', 'data']

      await wrapper.vm.$nextTick()
      vm.handlePopoverOpen(false)

      expect(vm.activePath).toEqual([])
    })

    it('打开Popover时设置openPopover为true', async () => {
      const wrapper = mount(ValueSourceSelector, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      vm.handlePopoverOpen(true)

      expect(vm.openPopover).toBe(true)
    })
  })

  describe('数据类型标签', () => {
    it('显示数据类型标签', async () => {
      const wrapper = mount(ValueSourceSelector, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      vm.openPopover = true
      await wrapper.vm.$nextTick()

      expect(vm.cascaderOptions[0].dataType).toBe('object')
      expect(vm.cascaderOptions[1].dataType).toBe('any')
    })
  })

  describe('对象类型属性选择', () => {
    it('应该能够选择对象类型属性本身', async () => {
      const wrapper = mount(ValueSourceSelector, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      vm.openPopover = true
      await wrapper.vm.$nextTick()

      const option = { value: '', label: '(对象本身)', dataType: 'object' }
      vm.activePath = ['node-1', 'headers']
      vm.selectOption(option)

      const emitted = wrapper.emitted('update:modelValue') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0].sourceNodeId).toBe('node-1')
      expect(emitted[0][0].sourceFieldPath).toBe('headers')
    })

    it('应该能够选择嵌套对象的中间层级', async () => {
      const wrapper = mount(ValueSourceSelector, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      vm.openPopover = true
      await wrapper.vm.$nextTick()

      const option = {
        value: 'headers.nested',
        label: 'nested',
        dataType: 'object',
        children: [
          { value: 'subField', label: 'subField', dataType: 'string' },
        ],
      }
      vm.activePath = ['node-1']
      vm.selectOption(option)

      const emitted = wrapper.emitted('update:modelValue') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0].sourceNodeId).toBe('node-1')
      expect(emitted[0][0].sourceFieldPath).toBe('headers.nested')
    })

    it('应该能够选择嵌套对象的叶子节点', async () => {
      const wrapper = mount(ValueSourceSelector, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      vm.openPopover = true
      await wrapper.vm.$nextTick()

      const option = {
        value: 'content-type',
        label: 'content-type',
        dataType: 'string',
      }
      vm.activePath = ['node-1', 'headers']
      vm.selectOption(option)

      const emitted = wrapper.emitted('update:modelValue') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0].sourceNodeId).toBe('node-1')
      expect(emitted[0][0].sourceFieldPath).toBe('headers.content-type')
    })

    it('应该区分展开和选择操作', async () => {
      const wrapper = mount(ValueSourceSelector, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      vm.openPopover = true
      await wrapper.vm.$nextTick()

      const optionWithChildren = {
        value: 'headers',
        label: 'headers',
        dataType: 'object',
        children: [
          { value: '', label: '(对象本身)', dataType: 'object' },
          { value: 'content-type', label: 'content-type', dataType: 'string' },
        ],
      }

      vm.activePath = ['node-1']
      vm.handleOptionClick(optionWithChildren)
      expect(vm.activePath).toEqual(['node-1', 'headers'])

      const optionWithoutChildren = {
        value: 'data',
        label: 'data',
        dataType: 'string',
      }
      vm.activePath = ['node-1']
      vm.selectOption(optionWithoutChildren)
      expect(vm.openPopover).toBe(false)
      expect(vm.activePath).toEqual([])
    })
  })
})
