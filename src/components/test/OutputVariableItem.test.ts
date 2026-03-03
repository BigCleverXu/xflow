import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { ref } from 'vue'
import { DataType } from '@/types/model/node'
import OutputVariableItem from '@/components/OutputVariableItem.vue'
import type { InputVariable } from '@/types/model/node'

vi.mock('@/composables/useUpstreamNodes', () => ({
  buildCascaderOptions: () => [
    {
      value: 'node-1',
      label: 'HTTP请求',
      dataType: DataType.OBJECT,
      children: [
        { value: '', label: '整个节点输出', dataType: DataType.OBJECT },
        { value: 'name', label: 'name', dataType: DataType.STRING },
        { value: 'count', label: 'count', dataType: DataType.NUMBER },
        { value: 'active', label: 'active', dataType: DataType.BOOLEAN },
        { value: 'anyField', label: 'anyField', dataType: DataType.ANY },
        { value: 'objField', label: 'objField', dataType: DataType.OBJECT },
        { value: 'arrField', label: 'arrField', dataType: DataType.ARRAY }
      ]
    }
  ]
}))

const mockUpstreamNodes = [
  { id: 'node-1', label: 'HTTP请求', type: 'http-request', outputType: DataType.OBJECT }
]

describe('OutputVariableItem - 类型自动转换', () => {
  const createWrapper = (variable: InputVariable) => {
    return mount(OutputVariableItem, {
      props: {
        variable,
        upstreamNodes: mockUpstreamNodes,
        depth: 0
      }
    })
  }

  describe('selectOption - 类型转换逻辑', () => {
    it('选择 string 属性时，number 类型应自动转换为 string', async () => {
      const variable: InputVariable = {
        id: 'var-1',
        name: 'testVar',
        type: DataType.NUMBER
      }
      const wrapper = createWrapper(variable)

      const option = {
        value: 'name',
        label: 'name',
        dataType: DataType.STRING
      }

      const vm = wrapper.vm as any
      vm.activePath = ['node-1']
      vm.selectOption(option)

      const emitted = wrapper.emitted('update') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0].type).toBe(DataType.STRING)
      expect(emitted[0][0].sourceNodeId).toBe('node-1')
      expect(emitted[0][0].sourceFieldPath).toBe('name')
    })

    it('选择 number 属性时，string 类型应自动转换为 number', async () => {
      const variable: InputVariable = {
        id: 'var-1',
        name: 'testVar',
        type: DataType.STRING
      }
      const wrapper = createWrapper(variable)

      const option = {
        value: 'count',
        label: 'count',
        dataType: DataType.NUMBER
      }

      const vm = wrapper.vm as any
      vm.activePath = ['node-1']
      vm.selectOption(option)

      const emitted = wrapper.emitted('update') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0].type).toBe(DataType.NUMBER)
      expect(emitted[0][0].sourceNodeId).toBe('node-1')
      expect(emitted[0][0].sourceFieldPath).toBe('count')
    })

    it('选择 boolean 属性时，string 类型应自动转换为 boolean', async () => {
      const variable: InputVariable = {
        id: 'var-1',
        name: 'testVar',
        type: DataType.STRING
      }
      const wrapper = createWrapper(variable)

      const option = {
        value: 'active',
        label: 'active',
        dataType: DataType.BOOLEAN
      }

      const vm = wrapper.vm as any
      vm.activePath = ['node-1']
      vm.selectOption(option)

      const emitted = wrapper.emitted('update') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0].type).toBe(DataType.BOOLEAN)
    })

    it('选择相同类型属性时，类型保持不变', async () => {
      const variable: InputVariable = {
        id: 'var-1',
        name: 'testVar',
        type: DataType.STRING
      }
      const wrapper = createWrapper(variable)

      const option = {
        value: 'name',
        label: 'name',
        dataType: DataType.STRING
      }

      const vm = wrapper.vm as any
      vm.activePath = ['node-1']
      vm.selectOption(option)

      const emitted = wrapper.emitted('update') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0].type).toBe(DataType.STRING)
    })

    it('选择 any 类型属性时，类型保持不变', async () => {
      const variable: InputVariable = {
        id: 'var-1',
        name: 'testVar',
        type: DataType.NUMBER
      }
      const wrapper = createWrapper(variable)

      const option = {
        value: 'anyField',
        label: 'anyField',
        dataType: DataType.ANY
      }

      const vm = wrapper.vm as any
      vm.activePath = ['node-1']
      vm.selectOption(option)

      const emitted = wrapper.emitted('update') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0].type).toBe(DataType.NUMBER)
    })

    it('选择 object 类型属性时，类型应自动切换为 object', async () => {
      const variable: InputVariable = {
        id: 'var-1',
        name: 'testVar',
        type: DataType.STRING
      }
      const wrapper = createWrapper(variable)

      const option = {
        value: 'objField',
        label: 'objField',
        dataType: DataType.OBJECT
      }

      const vm = wrapper.vm as any
      vm.activePath = ['node-1']
      vm.selectOption(option)

      const emitted = wrapper.emitted('update') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0].type).toBe(DataType.OBJECT)
    })

    it('选择 array 类型属性时，类型应自动切换为 array', async () => {
      const variable: InputVariable = {
        id: 'var-1',
        name: 'testVar',
        type: DataType.STRING
      }
      const wrapper = createWrapper(variable)

      const option = {
        value: 'arrField',
        label: 'arrField',
        dataType: DataType.ARRAY
      }

      const vm = wrapper.vm as any
      vm.activePath = ['node-1']
      vm.selectOption(option)

      const emitted = wrapper.emitted('update') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0].type).toBe(DataType.ARRAY)
    })

    it('选择属性时应正确设置 sourceNodeId 和 sourceFieldPath', async () => {
      const variable: InputVariable = {
        id: 'var-1',
        name: 'testVar',
        type: DataType.STRING
      }
      const wrapper = createWrapper(variable)

      const option = {
        value: 'name',
        label: 'name',
        dataType: DataType.STRING
      }

      const vm = wrapper.vm as any
      vm.activePath = ['node-1']
      vm.selectOption(option)

      const emitted = wrapper.emitted('update') as any
      expect(emitted[0][0].sourceNodeId).toBe('node-1')
      expect(emitted[0][0].sourceFieldPath).toBe('name')
      expect(emitted[0][0].isFixedValue).toBe(false)
      expect(emitted[0][0].fixedValue).toBeUndefined()
    })
  })

  describe('对象类型属性选择', () => {
    it('应该能够选择对象类型属性本身', async () => {
      const variable: InputVariable = {
        id: 'var-1',
        name: 'testVar',
        type: DataType.OBJECT
      }
      const wrapper = createWrapper(variable)

      const option = {
        value: '',
        label: '(对象本身)',
        dataType: DataType.OBJECT
      }

      const vm = wrapper.vm as any
      vm.activePath = ['node-1', 'objField']
      vm.selectOption(option)

      const emitted = wrapper.emitted('update') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0].sourceNodeId).toBe('node-1')
      expect(emitted[0][0].sourceFieldPath).toBe('objField')
      expect(emitted[0][0].type).toBe(DataType.OBJECT)
    })

    it('应该能够选择嵌套对象的中间层级', async () => {
      const variable: InputVariable = {
        id: 'var-1',
        name: 'testVar',
        type: DataType.OBJECT
      }
      const wrapper = createWrapper(variable)

      const option = {
        value: 'objField.nested',
        label: 'nested',
        dataType: DataType.OBJECT,
        children: [
          { value: '', label: '(对象本身)', dataType: DataType.OBJECT },
          { value: 'subField', label: 'subField', dataType: DataType.STRING }
        ]
      }

      const vm = wrapper.vm as any
      vm.activePath = ['node-1']
      vm.selectOption(option)

      const emitted = wrapper.emitted('update') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0].sourceNodeId).toBe('node-1')
      expect(emitted[0][0].sourceFieldPath).toBe('objField.nested')
      expect(emitted[0][0].type).toBe(DataType.OBJECT)
    })

    it('选择对象类型属性时应该自动转换类型', async () => {
      const variable: InputVariable = {
        id: 'var-1',
        name: 'testVar',
        type: DataType.STRING
      }
      const wrapper = createWrapper(variable)

      const option = {
        value: '',
        label: '(对象本身)',
        dataType: DataType.OBJECT
      }

      const vm = wrapper.vm as any
      vm.activePath = ['node-1', 'objField']
      vm.selectOption(option)

      const emitted = wrapper.emitted('update') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0].type).toBe(DataType.OBJECT)
    })

    it('应该区分展开和选择操作', async () => {
      const variable: InputVariable = {
        id: 'var-1',
        name: 'testVar',
        type: DataType.STRING
      }
      const wrapper = createWrapper(variable)

      const vm = wrapper.vm as any
      vm.isOpen = true
      await wrapper.vm.$nextTick()

      const optionWithChildren = {
        value: 'objField',
        label: 'objField',
        dataType: DataType.OBJECT,
        children: [
          { value: '', label: '(对象本身)', dataType: DataType.OBJECT },
          { value: 'subField', label: 'subField', dataType: DataType.STRING }
        ]
      }

      vm.activePath = ['node-1']
      vm.handleOptionClick(optionWithChildren)
      expect(vm.activePath).toEqual(['node-1', 'objField'])

      const optionWithoutChildren = { value: 'name', label: 'name', dataType: DataType.STRING }
      vm.activePath = ['node-1']
      vm.handleOptionClick(optionWithoutChildren)
      expect(vm.isOpen).toBe(false)
    })
  })
})
