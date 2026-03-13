import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ref, computed } from 'vue'
import { useNodeValidation } from '@/composables/useNodeValidation'
import { DataType } from '@/types/model/node'

vi.mock('vue-sonner', () => ({
  toast: {
    error: vi.fn(),
    warning: vi.fn(),
    success: vi.fn(),
  },
}))

vi.mock('@/utils/typeUtils', () => ({
  isTypeCompatible: vi.fn((source, target) => {
    if (source === target) return true
    if (source === 'any' || target === 'any') return true
    return false
  }),
  getDataTypeLabel: vi.fn((type) => type),
}))

describe('useNodeValidation', () => {
  let options: any

  beforeEach(() => {
    vi.clearAllMocks()

    options = {
      nodeName: ref('testNode'),
      nodeProperties: ref({
        url: 'http://example.com',
        method: 'GET',
      }),
      configSchema: ref([
        { key: 'url', required: true },
        { key: 'method', required: false },
      ]),
      selectedSourceNode: computed(() => undefined),
      outputDataType: ref(DataType.STRING),
    }
  })

  describe('validateConfig', () => {
    it('应该验证通过有效的配置', () => {
      const { validateConfig } = useNodeValidation(options)

      const result = validateConfig()

      expect(result).toBe(true)
    })

    it('应该验证失败当节点名称为空', () => {
      options.nodeName.value = ''
      const { validateConfig } = useNodeValidation(options)

      const result = validateConfig()

      expect(result).toBe(false)
    })

    it('应该验证失败当必填字段为空', () => {
      options.nodeProperties.value.url = ''
      const { validateConfig } = useNodeValidation(options)

      const result = validateConfig()

      expect(result).toBe(false)
    })
  })

  describe('hasTypeMismatch', () => {
    it('当没有前置节点时应该返回false', () => {
      const { hasTypeMismatch } = useNodeValidation(options)

      expect(hasTypeMismatch.value).toBe(false)
    })

    it('当类型兼容时应该返回false', () => {
      options.selectedSourceNode = computed(() => ({
        id: 'node-1',
        text: '前置节点',
        type: 'http-node',
        outputDataType: DataType.STRING,
      }))
      options.outputDataType = ref(DataType.STRING)
      const { hasTypeMismatch } = useNodeValidation(options)

      expect(hasTypeMismatch.value).toBe(false)
    })

    it('当类型不兼容时应该返回true', () => {
      options.selectedSourceNode = computed(() => ({
        id: 'node-1',
        text: '前置节点',
        type: 'http-node',
        outputDataType: DataType.NUMBER,
      }))
      options.outputDataType = ref(DataType.STRING)
      const { hasTypeMismatch } = useNodeValidation(options)

      expect(hasTypeMismatch.value).toBe(true)
    })
  })

  describe('validateSingleField', () => {
    it('应该验证节点名称字段', () => {
      const { validateSingleField } = useNodeValidation(options)

      const error = validateSingleField('nodeName', '')

      expect(error).not.toBeNull()
    })

    it('应该验证必填字段', () => {
      const { validateSingleField } = useNodeValidation(options)

      const error = validateSingleField('url', '')

      expect(error).not.toBeNull()
    })

    it('应该通过非必填字段的验证', () => {
      const { validateSingleField } = useNodeValidation(options)

      const error = validateSingleField('method', '')

      expect(error).toBeNull()
    })
  })

  describe('updateTypeWarning', () => {
    it('当类型不匹配时应该设置警告', () => {
      options.selectedSourceNode = computed(() => ({
        id: 'node-1',
        text: '前置节点',
        type: 'http-node',
        outputDataType: DataType.NUMBER,
      }))
      options.outputDataType = ref(DataType.STRING)
      const { typeWarning, updateTypeWarning } = useNodeValidation(options)

      updateTypeWarning()

      expect(typeWarning.value).not.toBeNull()
    })

    it('当类型匹配时应该清除警告', () => {
      options.selectedSourceNode = computed(() => ({
        id: 'node-1',
        text: '前置节点',
        type: 'http-node',
        outputDataType: DataType.STRING,
      }))
      options.outputDataType = ref(DataType.STRING)
      const { typeWarning, updateTypeWarning } = useNodeValidation(options)

      updateTypeWarning()

      expect(typeWarning.value).toBeNull()
    })
  })

  describe('validationErrors', () => {
    it('应该收集验证错误', () => {
      options.nodeName.value = ''
      const { validateConfig, validationErrors } = useNodeValidation(options)

      validateConfig()

      expect(validationErrors.value.nodeName).toBeDefined()
    })
  })
})
