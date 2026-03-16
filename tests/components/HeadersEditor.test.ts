import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { ref } from 'vue'
import HeadersEditor from '@/components/http-params/HeadersEditor.vue'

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
  modelValue: '',
  lf: mockLf,
  nodeId: 'test-node',
}

describe('HeadersEditor - parseHeaders 函数', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('纯节点属性引用解析', () => {
    it('应该正确解析节点属性引用格式 {{node-123.token}}', () => {
      const wrapper = mount(HeadersEditor, {
        props: {
          ...defaultProps,
          modelValue: '{"Authorization": "{{node-123.token}}"}',
        },
      })

      const vm = wrapper.vm as any
      const result = vm.parseHeaders('{"Authorization": "{{node-123.token}}"}')

      expect(result).toHaveLength(1)
      expect(result[0].key).toBe('Authorization')
      expect(result[0].valueType).toBe('node')
      expect(result[0].sourceNodeId).toBe('node-123')
      expect(result[0].sourceFieldPath).toBe('token')
    })

    it('应该正确解析多层字段路径 {{node-123.data.nested.field}}', () => {
      const wrapper = mount(HeadersEditor, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      const result = vm.parseHeaders(
        '{"X-Custom": "{{node-123.data.nested.field}}"}',
      )

      expect(result).toHaveLength(1)
      expect(result[0].valueType).toBe('node')
      expect(result[0].sourceNodeId).toBe('node-123')
      expect(result[0].sourceFieldPath).toBe('data.nested.field')
    })
  })

  describe('纯节点引用（无字段路径）', () => {
    it('应该正确解析无字段路径的节点引用 {{node-456}}', () => {
      const wrapper = mount(HeadersEditor, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      const result = vm.parseHeaders('{"X-Custom": "{{node-456}}"}')

      expect(result).toHaveLength(1)
      expect(result[0].key).toBe('X-Custom')
      expect(result[0].valueType).toBe('node')
      expect(result[0].sourceNodeId).toBe('node-456')
      expect(result[0].sourceFieldPath).toBeUndefined()
    })

    it('应该正确解析带空格的节点引用 {{ node-789 }}', () => {
      const wrapper = mount(HeadersEditor, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      const result = vm.parseHeaders('{"X-Space": "{{ node-789 }}"}')

      expect(result).toHaveLength(1)
      expect(result[0].valueType).toBe('node')
      expect(result[0].sourceNodeId).toBe('node-789')
      expect(result[0].sourceFieldPath).toBeUndefined()
    })
  })

  describe('固定值解析', () => {
    it('应该正确解析固定值 application/json', () => {
      const wrapper = mount(HeadersEditor, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      const result = vm.parseHeaders('{"Content-Type": "application/json"}')

      expect(result).toHaveLength(1)
      expect(result[0].key).toBe('Content-Type')
      expect(result[0].valueType).toBe('fixed')
      expect(result[0].fixedValue).toBe('application/json')
    })

    it('应该正确解析空字符串固定值', () => {
      const wrapper = mount(HeadersEditor, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      const result = vm.parseHeaders('{"X-Empty": ""}')

      expect(result).toHaveLength(1)
      expect(result[0].valueType).toBe('fixed')
      expect(result[0].fixedValue).toBe('')
    })

    it('应该正确解析数字类型的值（转换为字符串）', () => {
      const wrapper = mount(HeadersEditor, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      const result = vm.parseHeaders('{"X-Number": 12345}')

      expect(result).toHaveLength(1)
      expect(result[0].valueType).toBe('fixed')
      expect(result[0].fixedValue).toBe('12345')
    })
  })

  describe('混合格式解析', () => {
    it('应该将前缀+节点引用识别为固定值', () => {
      const wrapper = mount(HeadersEditor, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      const result = vm.parseHeaders(
        '{"X-Mixed": "prefix{{node-123.field}}suffix"}',
      )

      expect(result).toHaveLength(1)
      expect(result[0].key).toBe('X-Mixed')
      expect(result[0].valueType).toBe('fixed')
      expect(result[0].fixedValue).toBe('prefix{{node-123.field}}suffix')
    })

    it('应该将只有前缀的节点引用识别为固定值', () => {
      const wrapper = mount(HeadersEditor, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      const result = vm.parseHeaders(
        '{"X-Prefix": "Bearer {{node-123.token}}"}',
      )

      expect(result).toHaveLength(1)
      expect(result[0].valueType).toBe('fixed')
      expect(result[0].fixedValue).toBe('Bearer {{node-123.token}}')
    })

    it('应该将只有后缀的节点引用识别为固定值', () => {
      const wrapper = mount(HeadersEditor, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      const result = vm.parseHeaders(
        '{"X-Suffix": "{{node-123.token}}-suffix"}',
      )

      expect(result).toHaveLength(1)
      expect(result[0].valueType).toBe('fixed')
      expect(result[0].fixedValue).toBe('{{node-123.token}}-suffix')
    })

    it('应该将多个节点引用识别为固定值', () => {
      const wrapper = mount(HeadersEditor, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      const result = vm.parseHeaders(
        '{"X-Multi": "{{node-1.field1}}{{node-2.field2}}"}',
      )

      expect(result).toHaveLength(1)
      expect(result[0].valueType).toBe('fixed')
      expect(result[0].fixedValue).toBe('{{node-1.field1}}{{node-2.field2}}')
    })
  })

  describe('边界情况', () => {
    it('空字符串输入应返回空数组', () => {
      const wrapper = mount(HeadersEditor, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      const result = vm.parseHeaders('')

      expect(result).toEqual([])
    })

    it('只有空格的输入应返回空数组', () => {
      const wrapper = mount(HeadersEditor, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      const result = vm.parseHeaders('   ')

      expect(result).toEqual([])
    })

    it('空对象 {} 应返回空数组', () => {
      const wrapper = mount(HeadersEditor, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      const result = vm.parseHeaders('{}')

      expect(result).toEqual([])
    })

    it('无效 JSON 应返回空数组', () => {
      const wrapper = mount(HeadersEditor, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      const result = vm.parseHeaders('{"invalid": json}')

      expect(result).toEqual([])
    })

    it('非对象 JSON 应返回空数组', () => {
      const wrapper = mount(HeadersEditor, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any

      expect(vm.parseHeaders('null')).toEqual([])
      expect(vm.parseHeaders('[]')).toEqual([])
      expect(vm.parseHeaders('"string"')).toEqual([])
      expect(vm.parseHeaders('123')).toEqual([])
    })

    it('多个节点属性引用应正确解析', () => {
      const wrapper = mount(HeadersEditor, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      const result = vm.parseHeaders(
        '{"Authorization": "{{node-1.token}}", "X-User-Id": "{{node-2.userId}}", "Content-Type": "application/json"}',
      )

      expect(result).toHaveLength(3)

      expect(result[0].key).toBe('Authorization')
      expect(result[0].valueType).toBe('node')
      expect(result[0].sourceNodeId).toBe('node-1')
      expect(result[0].sourceFieldPath).toBe('token')

      expect(result[1].key).toBe('X-User-Id')
      expect(result[1].valueType).toBe('node')
      expect(result[1].sourceNodeId).toBe('node-2')
      expect(result[1].sourceFieldPath).toBe('userId')

      expect(result[2].key).toBe('Content-Type')
      expect(result[2].valueType).toBe('fixed')
      expect(result[2].fixedValue).toBe('application/json')
    })

    it('每个解析结果应包含唯一 id', () => {
      const wrapper = mount(HeadersEditor, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      const result = vm.parseHeaders(
        '{"A": "{{node-1.a}}", "B": "{{node-2.b}}"}',
      )

      expect(result).toHaveLength(2)
      expect(result[0].id).toBeDefined()
      expect(result[1].id).toBeDefined()
      expect(result[0].id).not.toBe(result[1].id)
    })

    it('预设请求头应标记 isPreset 为 true', () => {
      const wrapper = mount(HeadersEditor, {
        props: defaultProps,
      })

      const vm = wrapper.vm as any
      const result = vm.parseHeaders(
        '{"Content-Type": "application/json", "X-Custom": "value"}',
      )

      expect(result).toHaveLength(2)
      expect(result[0].key).toBe('Content-Type')
      expect(result[0].isPreset).toBe(true)
      expect(result[1].key).toBe('X-Custom')
      expect(result[1].isPreset).toBe(false)
    })
  })
})
