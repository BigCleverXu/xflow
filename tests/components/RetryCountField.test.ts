import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import RetryCountField from '@/components/node-config/RetryCountField.vue'

vi.mock('@/components/ui/number-field', () => ({
  NumberField: {
    name: 'NumberField',
    template: '<div class="number-field-mock"><slot /></div>',
    props: ['modelValue', 'min', 'step', 'disabled', 'formatOptions'],
  },
  NumberFieldContent: {
    name: 'NumberFieldContent',
    template: '<div class="number-field-content-mock"><slot /></div>',
  },
  NumberFieldDecrement: {
    name: 'NumberFieldDecrement',
    template: '<button class="number-field-decrement-mock">-</button>',
  },
  NumberFieldIncrement: {
    name: 'NumberFieldIncrement',
    template: '<button class="number-field-increment-mock">+</button>',
  },
  NumberFieldInput: {
    name: 'NumberFieldInput',
    template: '<input class="number-field-input-mock" type="text" />',
  },
}))

describe('RetryCountField', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('基础渲染', () => {
    it('应该正确渲染组件', () => {
      const wrapper = mount(RetryCountField, {
        props: { modelValue: 0 },
      })

      expect(wrapper.find('.number-field-mock').exists()).toBe(true)
      expect(wrapper.text()).toContain('重试次数')
    })

    it('应该显示帮助文本', () => {
      const wrapper = mount(RetryCountField, {
        props: { modelValue: 0 },
      })

      expect(wrapper.text()).toContain('HTTP请求失败时的自动重试次数')
      expect(wrapper.text()).toContain('最小值为0')
    })
  })

  describe('数值绑定', () => {
    it('应该正确绑定modelValue', () => {
      const wrapper = mount(RetryCountField, {
        props: { modelValue: 5 },
      })

      const numberField = wrapper.findComponent({ name: 'NumberField' })
      expect(numberField.props('modelValue')).toBe(5)
    })

    it('当modelValue为null或undefined时应使用默认值0', () => {
      const wrapper = mount(RetryCountField, {
        props: { modelValue: null as any },
      })

      const numberField = wrapper.findComponent({ name: 'NumberField' })
      expect(numberField.props('modelValue')).toBe(0)
    })
  })

  describe('数值验证', () => {
    it('应触发update:modelValue事件', async () => {
      const wrapper = mount(RetryCountField, {
        props: { modelValue: 0 },
      })

      const numberField = wrapper.findComponent({ name: 'NumberField' })
      await numberField.vm.$emit('update:modelValue', 3)

      const emitted = wrapper.emitted('update:modelValue')
      expect(emitted).toBeTruthy()
      expect(emitted![0][0]).toBe(3)
    })

    it('负数应被转换为0', async () => {
      const wrapper = mount(RetryCountField, {
        props: { modelValue: 0 },
      })

      const vm = wrapper.vm as any
      vm.handleInputChange(-5)

      const emitted = wrapper.emitted('update:modelValue')
      expect(emitted).toBeTruthy()
      expect(emitted![0][0]).toBe(0)
    })

    it('非整数应被向下取整', async () => {
      const wrapper = mount(RetryCountField, {
        props: { modelValue: 0 },
      })

      const vm = wrapper.vm as any
      vm.handleInputChange(3.7)

      const emitted = wrapper.emitted('update:modelValue')
      expect(emitted).toBeTruthy()
      expect(emitted![0][0]).toBe(3)
    })

    it('undefined值应被转换为0', async () => {
      const wrapper = mount(RetryCountField, {
        props: { modelValue: 5 },
      })

      const vm = wrapper.vm as any
      vm.handleInputChange(undefined)

      const emitted = wrapper.emitted('update:modelValue')
      expect(emitted).toBeTruthy()
      expect(emitted![0][0]).toBe(0)
    })

    it('NaN值应被转换为0', async () => {
      const wrapper = mount(RetryCountField, {
        props: { modelValue: 5 },
      })

      const vm = wrapper.vm as any
      vm.handleInputChange(NaN)

      const emitted = wrapper.emitted('update:modelValue')
      expect(emitted).toBeTruthy()
      expect(emitted![0][0]).toBe(0)
    })
  })

  describe('禁用状态', () => {
    it('disabled为true时应传递给NumberField', () => {
      const wrapper = mount(RetryCountField, {
        props: { modelValue: 0, disabled: true },
      })

      const numberField = wrapper.findComponent({ name: 'NumberField' })
      expect(numberField.props('disabled')).toBe(true)
    })

    it('disabled默认为false', () => {
      const wrapper = mount(RetryCountField, {
        props: { modelValue: 0 },
      })

      const numberField = wrapper.findComponent({ name: 'NumberField' })
      expect(numberField.props('disabled')).toBe(false)
    })
  })

  describe('NumberField配置', () => {
    it('应设置min为0', () => {
      const wrapper = mount(RetryCountField, {
        props: { modelValue: 0 },
      })

      const numberField = wrapper.findComponent({ name: 'NumberField' })
      expect(numberField.props('min')).toBe(0)
    })

    it('应设置step为1', () => {
      const wrapper = mount(RetryCountField, {
        props: { modelValue: 0 },
      })

      const numberField = wrapper.findComponent({ name: 'NumberField' })
      expect(numberField.props('step')).toBe(1)
    })

    it('应设置formatOptions禁止小数', () => {
      const wrapper = mount(RetryCountField, {
        props: { modelValue: 0 },
      })

      const numberField = wrapper.findComponent({ name: 'NumberField' })
      expect(numberField.props('formatOptions')).toEqual({
        maximumFractionDigits: 0,
      })
    })
  })
})
