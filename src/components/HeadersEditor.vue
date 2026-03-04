<script setup lang="ts">
  import { ref, watch, toRef, computed } from 'vue'
  import { Plus, Trash2 } from 'lucide-vue-next'
  import Button from './ui/button/Button.vue'
  import Input from './ui/input/Input.vue'
  import Select from './ui/select/Select.vue'
  import SelectContent from './ui/select/SelectContent.vue'
  import SelectItem from './ui/select/SelectItem.vue'
  import SelectTrigger from './ui/select/SelectTrigger.vue'
  import SelectValue from './ui/select/SelectValue.vue'
  import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from './ui/table'
  import { generateId } from '@/utils/typeUtils'
  import { headerKeySchema, createUniqueKeysSchema } from '@/schemas/httpParamsSchema'
  import ValueSourceSelector from './ValueSourceSelector.vue'

  export interface ValueSource {
    valueType: 'node' | 'fixed'
    sourceNodeId?: string
    sourceFieldPath?: string
    fixedValue?: string
  }

  export interface HttpHeader {
    id: string
    key: string
    valueType: 'node' | 'fixed'
    sourceNodeId?: string
    sourceFieldPath?: string
    fixedValue?: string
    isPreset: boolean
  }

  export interface PresetHeader {
    key: string
    label: string
    description: string
    presetValues?: string[]
  }

  const PRESET_HEADERS: PresetHeader[] = [
    {
      key: 'Content-Type',
      label: 'Content-Type',
      description: '内容类型',
      presetValues: ['application/json', 'application/x-www-form-urlencoded', 'multipart/form-data', 'text/plain', 'text/html', 'application/xml']
    },
    {
      key: 'Accept',
      label: 'Accept',
      description: '接受类型',
      presetValues: ['application/json', 'text/html', 'application/xml', '*/*']
    },
    {
      key: 'User-Agent',
      label: 'User-Agent',
      description: '用户代理',
      presetValues: ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36', 'Mozilla/5.0 (iPhone; CPU iPhone OS like Mac OS X) AppleWebKit/605.1.15', 'PostmanRuntime/7.26.8', 'node-fetch/1.0']
    },
    {
      key: 'Cache-Control',
      label: 'Cache-Control',
      description: '缓存控制',
      presetValues: ['no-cache', 'no-store', 'max-age=0', 'must-revalidate']
    },
    {
      key: 'Accept-Encoding',
      label: 'Accept-Encoding',
      description: '接受编码',
      presetValues: ['gzip', 'deflate', 'br', 'gzip, deflate, br']
    },
    {
      key: 'Accept-Language',
      label: 'Accept-Language',
      description: '接受语言',
      presetValues: ['zh-CN', 'en-US', 'zh-CN,zh;q=0.9,en;q=0.8']
    }
  ]

  interface Props {
    modelValue: string | HttpHeader[]
    lf?: any
    nodeId?: string
  }

  const props = defineProps<Props>()

  const emit = defineEmits<{
    (e: 'update:modelValue', value: string | HttpHeader[]): void
  }>()

  const lfRef = toRef(props, 'lf')
  const nodeIdRef = toRef(props, 'nodeId')

  const headers = ref<HttpHeader[]>([])
  const showValueDropdown = ref<string | null>(null)

  const parseHeaders = (jsonString: string): HttpHeader[] => {
    if (!jsonString || jsonString.trim() === '' || jsonString === '{}') {
      return []
    }

    try {
      const parsed = JSON.parse(jsonString)
      if (typeof parsed !== 'object' || parsed === null) {
        return []
      }

      return Object.entries(parsed).map(([key, value]) => {
        const strValue = String(value)
        const nodeRefMatch = strValue.match(/^\{\{([^}]+)\}\}$/)

        if (nodeRefMatch) {
          const ref = nodeRefMatch[1].trim()
          const [nodeId, ...fieldParts] = ref.split('.')
          const fieldPath = fieldParts.length > 0 ? fieldParts.join('.') : undefined

          return {
            id: generateId('header'),
            key,
            valueType: 'node' as const,
            sourceNodeId: nodeId,
            sourceFieldPath: fieldPath,
            isPreset: PRESET_HEADERS.some(p => p.key === key)
          }
        }

        return {
          id: generateId('header'),
          key,
          valueType: 'fixed' as const,
          fixedValue: strValue,
          isPreset: PRESET_HEADERS.some(p => p.key === key)
        }
      })
    } catch {
      return []
    }
  }

  const headersToJson = (headerList: HttpHeader[]): string => {
    const obj: Record<string, string> = {}
    headerList.forEach(h => {
      if (h.key && h.key.trim()) {
        if (h.valueType === 'fixed') {
          obj[h.key] = h.fixedValue || ''
        } else if (h.sourceNodeId) {
          obj[h.key] = `{{${h.sourceNodeId}.${h.sourceFieldPath || 'output'}}}`
        }
      }
    })
    return JSON.stringify(obj)
  }

  const headerToValueSource = (header: HttpHeader): ValueSource => {
    return {
      valueType: header.valueType,
      sourceNodeId: header.sourceNodeId,
      sourceFieldPath: header.sourceFieldPath,
      fixedValue: header.fixedValue
    }
  }

  const updateHeaderValueSource = (id: string, valueSource: ValueSource) => {
    const header = headers.value.find(h => h.id === id)
    if (header) {
      header.valueType = valueSource.valueType
      header.sourceNodeId = valueSource.sourceNodeId
      header.sourceFieldPath = valueSource.sourceFieldPath
      header.fixedValue = valueSource.fixedValue
    }
  }

  watch(
    () => props.modelValue,
    newValue => {
      const inputArray = Array.isArray(newValue) ? newValue : parseHeaders(newValue || '{}')
      const currentJson = headersToJson(headers.value)
      const newJson = headersToJson(inputArray)
      if (currentJson !== newJson) {
        headers.value = inputArray
      }
    },
    { immediate: true }
  )

  watch(
    headers,
    newHeaders => {
      emit('update:modelValue', newHeaders)
    },
    { deep: true }
  )

  const addHeader = () => {
    const newHeader: HttpHeader = {
      id: generateId('header'),
      key: '',
      valueType: 'fixed',
      fixedValue: '',
      isPreset: false
    }
    headers.value.push(newHeader)
  }

  const deleteHeader = (id: string) => {
    const index = headers.value.findIndex(h => h.id === id)
    if (index !== -1) {
      headers.value.splice(index, 1)
    }
  }

  const updateHeaderKey = (id: string, key: string) => {
    const header = headers.value.find(h => h.id === id)
    if (header) {
      header.key = key
      header.isPreset = PRESET_HEADERS.some(p => p.key === key)
    }
  }

  const updateFixedValue = (id: string, value: string) => {
    const header = headers.value.find(h => h.id === id)
    if (header) {
      header.fixedValue = value
    }
  }

  const selectPresetKey = (id: string, presetKey: string) => {
    const header = headers.value.find(h => h.id === id)
    const preset = PRESET_HEADERS.find(p => p.key === presetKey)
    if (header && preset) {
      header.key = preset.key
      header.fixedValue = preset.presetValues?.[0] || ''
      header.valueType = 'fixed'
      header.isPreset = true
    }
  }

  const selectPresetValue = (id: string, value: string) => {
    const header = headers.value.find(h => h.id === id)
    if (header) {
      header.fixedValue = value
    }
    showValueDropdown.value = null
  }

  const getCurrentPreset = (key: string) => {
    return PRESET_HEADERS.find(p => p.key === key)
  }

  const isDuplicateKey = (id: string, key: string) => {
    if (!key) return false
    return headers.value.filter(h => h.key === key && h.id !== id).length > 0
  }

  const getKeyError = (key: string): string | undefined => {
    if (!key || key.trim() === '') {
      return 'key名称为必填属性，请补充完整'
    }
    const result = headerKeySchema.safeParse(key)
    if (!result.success) {
      return result.error.errors[0]?.message
    }
    return undefined
  }

  const getHeaderError = (header: HttpHeader): string | undefined => {
    if (isDuplicateKey(header.id, header.key)) {
      return '键名重复'
    }
    return getKeyError(header.key)
  }
</script>

<template>
  <div class="headers-editor space-y-3">
    <div class="flex items-center justify-between">
      <h4 class="text-sm font-medium">请求头参数配置</h4>
      <Button variant="outline" size="sm" class="h-7 text-xs" @click="addHeader">
        <Plus class="w-3 h-3 mr-1" />
        添加请求头
      </Button>
    </div>

    <div v-if="headers.length === 0" class="text-sm text-gray-500 py-4 text-center border border-dashed rounded-lg">暂无请求头配置，点击上方按钮添加</div>

    <Table v-else class="border rounded-lg">
      <TableHeader>
        <TableRow class="bg-gray-50 hover:bg-gray-50">
          <TableHead class="w-[30%]">键名</TableHead>
          <TableHead class="w-[60%]">值</TableHead>
          <TableHead class="w-[10%] text-center">操作</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="header in headers" :key="header.id">
          <TableCell class="align-top">
            <div class="space-y-1">
              <Select :model-value="header.isPreset ? header.key : '__custom__'" @update:model-value="v => (v === '__custom__' ? ((header.key = ''), (header.isPreset = false)) : selectPresetKey(header.id, v as string))">
                <SelectTrigger class="h-8 text-sm">
                  <SelectValue placeholder="选择请求头" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="preset in PRESET_HEADERS" :key="preset.key" :value="preset.key">
                    <div class="flex flex-col">
                      <span>{{ preset.label }}</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="__custom__">
                    <span class="text-blue-600">自定义...</span>
                  </SelectItem>
                </SelectContent>
              </Select>
              <Input
                v-if="!header.isPreset || header.key === ''"
                :model-value="header.key"
                placeholder="请求头名称"
                class="h-7 text-xs"
                :class="{ 'ring-1 ring-red-300 border-red-300': getHeaderError(header) }"
                @input="(e: Event) => updateHeaderKey(header.id, (e.target as HTMLInputElement).value)"
              />
              <p v-if="getHeaderError(header)" class="text-xs font-medium text-red-500">{{ getHeaderError(header) }}</p>
            </div>
          </TableCell>
          <TableCell>
            <div>
              <ValueSourceSelector v-if="!header.isPreset" :model-value="headerToValueSource(header)" :lf="lf" :node-id="nodeId || ''" placeholder="输入固定值..." class="h-7" @update:model-value="(valueSource: ValueSource) => updateHeaderValueSource(header.id, valueSource)" />
              <div v-else-if="getCurrentPreset(header.key)?.presetValues" class="relative">
                <Input :model-value="header.fixedValue" placeholder="请求头值" class="h-7 text-xs pr-8" @input="(e: Event) => updateFixedValue(header.id, (e.target as HTMLInputElement).value)" />
                <button type="button" class="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-gray-100" @click="showValueDropdown = showValueDropdown === header.id ? null : header.id">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-400"><path d="m6 9 6 6 6-6" /></svg>
                </button>
                <div v-if="showValueDropdown === header.id" class="absolute top-full left-0 right-0 mt-1 bg-white border rounded-md shadow-lg z-50 max-h-32 overflow-y-auto">
                  <button v-for="pv in getCurrentPreset(header.key)?.presetValues" :key="pv" type="button" class="w-full px-2 py-1.5 text-left text-xs hover:bg-gray-100 transition-colors" @click="selectPresetValue(header.id, pv)">
                    {{ pv }}
                  </button>
                </div>
              </div>
              <Input v-else :model-value="header.fixedValue" placeholder="请求头值" class="h-7 text-xs" @input="(e: Event) => updateFixedValue(header.id, (e.target as HTMLInputElement).value)" />
            </div>
          </TableCell>
          <TableCell>
            <div class="flex items-center justify-center">
              <Button variant="ghost" size="icon-sm" class="h-6 w-6 text-muted-foreground hover:text-destructive" @click="deleteHeader(header.id)">
                <Trash2 class="w-3 h-3" />
              </Button>
            </div>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>

    <p class="text-xs text-gray-500">配置HTTP请求头，预设常用请求头或自定义键值对，值可选择上游节点属性或输入固定值</p>
  </div>
</template>
