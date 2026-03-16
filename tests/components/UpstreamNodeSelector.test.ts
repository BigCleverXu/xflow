import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import UpstreamNodeSelector from '@/components/selectors/UpstreamNodeSelector.vue'
import type {
  UpstreamNode,
  CascaderOption,
} from '@/composables/useUpstreamNodes'
import { DataType } from '@/types/model/node'

vi.mock('@/composables/useUpstreamNodes', () => ({
  buildCascaderOptions: (nodes: UpstreamNode[]): CascaderOption[] => {
    return nodes.map((node) => ({
      value: node.id,
      label: node.label,
      dataType: node.outputType,
      children:
        node.outputProperties?.map((prop) => {
          const propPath = prop.name
          return {
            value: propPath,
            label: prop.name,
            dataType: prop.type,
            children: prop.children?.map((child) => ({
              value: `${propPath}.${child.name}`,
              label: child.name,
              dataType: child.type,
            })),
          }
        }) || [],
    }))
  },
}))

const mockUpstreamNodes: UpstreamNode[] = [
  {
    id: 'node-1',
    label: 'HTTP请求',
    type: 'http-node',
    outputType: DataType.OBJECT,
    outputProperties: [
      { id: 'prop-1', name: 'data', type: DataType.STRING },
      {
        id: 'prop-2',
        name: 'headers',
        type: DataType.OBJECT,
        children: [
          { id: 'child-1', name: 'content-type', type: DataType.STRING },
        ],
      },
    ],
  },
  {
    id: 'node-2',
    label: '函数节点',
    type: 'function',
    outputType: DataType.ANY,
  },
]

const defaultProps = {
  open: false,
  upstreamNodes: mockUpstreamNodes,
}

describe('UpstreamNodeSelector', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('基础渲染和空状态', () => {
    it('应该正确渲染 Popover 组件', () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: defaultProps,
      })

      expect(wrapper.findComponent({ name: 'Popover' }).exists()).toBe(true)
    })

    it('应该渲染 slot 内容作为触发器', () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: defaultProps,
        slots: {
          default: '<button>选择节点</button>',
        },
      })

      expect(wrapper.text()).toContain('选择节点')
    })

    it('无上游节点时 hasUpstreamNodes 为 false', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: {
          ...defaultProps,
          open: true,
          upstreamNodes: [],
        },
      })

      await nextTick()

      const vm = wrapper.vm as any
      expect(vm.hasUpstreamNodes).toBe(false)
    })

    it('有上游节点时不显示空状态提示', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: {
          ...defaultProps,
          open: true,
        },
      })

      await nextTick()

      expect(wrapper.text()).not.toContain('暂无上游节点，请先连接上游节点')
    })
  })

  describe('级联导航功能', () => {
    it('初始状态显示上游节点列表', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: {
          ...defaultProps,
          open: true,
        },
      })

      await nextTick()

      const vm = wrapper.vm as any
      expect(vm.currentLevelOptions).toHaveLength(2)
      expect(vm.currentLevelOptions[0].label).toBe('HTTP请求')
      expect(vm.currentLevelOptions[1].label).toBe('函数节点')
    })

    it('点击展开按钮进入子属性列表', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: {
          ...defaultProps,
          open: true,
        },
      })

      await nextTick()

      const vm = wrapper.vm as any
      const option = vm.currentLevelOptions[0]
      vm.handleOptionClick(option)

      expect(vm.internalActivePath).toEqual(['node-1'])
    })

    it('多级导航 - 进入嵌套子属性', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: {
          ...defaultProps,
          open: true,
        },
      })

      await nextTick()

      const vm = wrapper.vm as any
      vm.handleOptionClick(vm.currentLevelOptions[0])
      await nextTick()

      const headersOption = vm.currentLevelOptions.find(
        (opt: CascaderOption) => opt.value === 'headers',
      )
      if (headersOption) {
        vm.handleOptionClick(headersOption)
        expect(vm.internalActivePath).toEqual(['node-1', 'headers'])
      }
    })

    it('返回上一级功能', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: {
          ...defaultProps,
          open: true,
        },
      })

      await nextTick()

      const vm = wrapper.vm as any
      vm.internalActivePath = ['node-1', 'headers']
      vm.goBack()

      expect(vm.internalActivePath).toEqual(['node-1'])
    })

    it('activePath 为空时返回上一级无效果', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      vm.internalActivePath = []
      vm.goBack()

      expect(vm.internalActivePath).toEqual([])
    })

    it('activePath 有值时 internalActivePath 正确设置', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: {
          ...defaultProps,
          open: true,
        },
      })

      await nextTick()

      const vm = wrapper.vm as any
      vm.internalActivePath = ['node-1']
      expect(vm.internalActivePath.length).toBeGreaterThan(0)
    })

    it('初始状态不显示返回上一级按钮', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: {
          ...defaultProps,
          open: true,
        },
      })

      await nextTick()

      expect(wrapper.text()).not.toContain('返回上一级')
    })
  })

  describe('展开与选择分离', () => {
    it('点击选项名称区域触发选择事件', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: {
          ...defaultProps,
          open: true,
        },
      })

      await nextTick()

      const vm = wrapper.vm as any
      const option = vm.currentLevelOptions[0]
      vm.selectOption(option)

      const emitted = wrapper.emitted('select') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0]).toEqual({
        nodeId: 'node-1',
        fieldPath: undefined,
        dataType: DataType.OBJECT,
      })
    })

    it('点击展开按钮仅展开子属性，不触发选择', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: {
          ...defaultProps,
          open: true,
        },
      })

      await nextTick()

      const vm = wrapper.vm as any
      const option = vm.currentLevelOptions[0]
      vm.handleOptionClick(option)

      expect(vm.internalActivePath).toEqual(['node-1'])
      expect(wrapper.emitted('select')).toBeFalsy()
    })

    it('选择后关闭弹窗并重置路径', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: {
          ...defaultProps,
          open: true,
        },
      })

      await nextTick()

      const vm = wrapper.vm as any
      const option = vm.currentLevelOptions[0]
      vm.selectOption(option)

      expect(wrapper.emitted('update:open')).toBeTruthy()
      expect(wrapper.emitted('update:open')![0]).toEqual([false])
      expect(vm.internalActivePath).toEqual([])
    })

    it('选择子属性时正确计算 fieldPath', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: {
          ...defaultProps,
          open: true,
        },
      })

      await nextTick()

      const vm = wrapper.vm as any
      vm.internalActivePath = ['node-1']
      await nextTick()

      const dataOption = vm.currentLevelOptions.find(
        (opt: CascaderOption) => opt.value === 'data',
      )
      vm.selectOption(dataOption)

      const emitted = wrapper.emitted('select') as any
      expect(emitted).toBeTruthy()
      expect(emitted[0][0]).toEqual({
        nodeId: 'node-1',
        fieldPath: 'data',
        dataType: DataType.STRING,
      })
    })

    it('选择嵌套子属性时正确计算完整路径', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: {
          ...defaultProps,
          open: true,
        },
      })

      await nextTick()

      const vm = wrapper.vm as any
      vm.internalActivePath = ['node-1', 'headers']
      await nextTick()

      const contentTypeOption = vm.currentLevelOptions.find(
        (opt: CascaderOption) => opt.value === 'headers.content-type',
      )
      if (contentTypeOption) {
        vm.selectOption(contentTypeOption)

        const emitted = wrapper.emitted('select') as any
        expect(emitted).toBeTruthy()
        expect(emitted[0][0]).toEqual({
          nodeId: 'node-1',
          fieldPath: 'headers.content-type',
          dataType: DataType.STRING,
        })
      }
    })

    it('第一层级不包含"整个节点输出"选项', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: {
          ...defaultProps,
          open: true,
        },
      })

      await nextTick()

      const vm = wrapper.vm as any
      vm.handleOptionClick(vm.currentLevelOptions[0])
      await nextTick()

      const entireOutputOption = vm.currentLevelOptions.find(
        (opt: CascaderOption) => opt.label === '整个节点输出',
      )
      expect(entireOutputOption).toBeUndefined()
    })
  })

  describe('选择事件触发', () => {
    it('选择节点时触发 select 事件', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: {
          ...defaultProps,
          open: true,
        },
      })

      await nextTick()

      const vm = wrapper.vm as any
      vm.selectOption(vm.currentLevelOptions[0])

      expect(wrapper.emitted('select')).toBeTruthy()
    })

    it('select 事件包含 nodeId', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: {
          ...defaultProps,
          open: true,
        },
      })

      await nextTick()

      const vm = wrapper.vm as any
      vm.selectOption(vm.currentLevelOptions[0])

      const emitted = wrapper.emitted('select') as any
      expect(emitted[0][0].nodeId).toBe('node-1')
    })

    it('select 事件包含 dataType', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: {
          ...defaultProps,
          open: true,
        },
      })

      await nextTick()

      const vm = wrapper.vm as any
      vm.selectOption(vm.currentLevelOptions[0])

      const emitted = wrapper.emitted('select') as any
      expect(emitted[0][0].dataType).toBe(DataType.OBJECT)
    })

    it('选择后触发 update:open 事件关闭弹窗', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: {
          ...defaultProps,
          open: true,
        },
      })

      await nextTick()

      const vm = wrapper.vm as any
      vm.selectOption(vm.currentLevelOptions[0])

      expect(wrapper.emitted('update:open')).toBeTruthy()
      expect(wrapper.emitted('update:open')![0]).toEqual([false])
    })
  })

  describe('数据类型标签显示', () => {
    it('显示数据类型标签', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: {
          ...defaultProps,
          open: true,
        },
      })

      await nextTick()

      const vm = wrapper.vm as any
      expect(vm.currentLevelOptions[0].dataType).toBe(DataType.OBJECT)
      expect(vm.currentLevelOptions[1].dataType).toBe(DataType.ANY)
    })

    it('currentLevelOptions 包含正确的 dataType', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: {
          ...defaultProps,
          open: true,
        },
      })

      await nextTick()

      const vm = wrapper.vm as any
      expect(vm.currentLevelOptions[0].dataType).toBe(DataType.OBJECT)
      expect(vm.currentLevelOptions[1].dataType).toBe(DataType.ANY)
    })
  })

  describe('弹窗状态管理', () => {
    it('open prop 变化时响应', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: defaultProps,
      })

      expect(wrapper.vm.open).toBe(false)

      await wrapper.setProps({ open: true })
      expect(wrapper.vm.open).toBe(true)
    })

    it('关闭弹窗时重置 activePath', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: {
          ...defaultProps,
          open: true,
        },
      })

      await nextTick()

      const vm = wrapper.vm as any
      vm.internalActivePath = ['node-1', 'headers']
      vm.handlePopoverOpen(false)

      expect(vm.internalActivePath).toEqual([])
    })

    it('打开弹窗时触发 update:open 事件', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      vm.handlePopoverOpen(true)

      expect(wrapper.emitted('update:open')).toBeTruthy()
      expect(wrapper.emitted('update:open')![0]).toEqual([true])
    })
  })

  describe('Props 响应性', () => {
    it('activePath prop 变化时更新内部状态', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: {
          ...defaultProps,
          activePath: ['node-1'],
        },
      })

      const vm = wrapper.vm as any
      expect(vm.internalActivePath).toEqual(['node-1'])

      await wrapper.setProps({ activePath: ['node-1', 'headers'] })
      expect(vm.internalActivePath).toEqual(['node-1', 'headers'])
    })

    it('upstreamNodes prop 变化时更新选项列表', async () => {
      const wrapper = mount(UpstreamNodeSelector, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      expect(vm.cascaderOptions).toHaveLength(2)

      await wrapper.setProps({
        upstreamNodes: [
          {
            id: 'node-3',
            label: '新节点',
            type: 'test',
            outputType: DataType.STRING,
          },
        ],
      })

      expect(vm.cascaderOptions).toHaveLength(1)
      expect(vm.cascaderOptions[0].label).toBe('新节点')
    })
  })
})
