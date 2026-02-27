<script setup lang="ts">
  import { ref, computed, watch, toRef } from 'vue'
  import { Plus, Trash2, ChevronDown, ChevronRight, Link, Unlink, Edit } from 'lucide-vue-next'
  import Button from './ui/button/Button.vue'
  import Input from './ui/input/Input.vue'
  import Select from './ui/select/Select.vue'
  import SelectContent from './ui/select/SelectContent.vue'
  import SelectItem from './ui/select/SelectItem.vue'
  import SelectTrigger from './ui/select/SelectTrigger.vue'
  import SelectValue from './ui/select/SelectValue.vue'
  import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
  import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from './ui/table'
  import { generateId } from '@/utils/typeUtils'
  import { useUpstreamNodes } from '@/composables/useUpstreamNodes'
  import type { CascaderOption } from '@/composables/useUpstreamNodes'
  import { buildCascaderOptions } from '@/composables/useUpstreamNodes'
  import { DataType } from '@/types/model/node'
  import { cn } from '@/lib/utils'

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
    modelValue: string
    lf?: any
    nodeId?: string
  }

  const props = defineProps<Props>()

  const emit = defineEmits<{
    (e: 'update:modelValue', value: string): void
  }>()

  const lfRef = toRef(props, 'lf')
  const nodeIdRef = toRef(props, 'nodeId')

  const { upstreamNodes } = useUpstreamNodes(lfRef, nodeIdRef)

  const headers = ref<HttpHeader[]>([])
  const showValueDropdown = ref<string | null>(null)
  const openPopoverId = ref<string | null>(null)
  const activePathMap = ref<Record<string, string[]>>({})

  const cascaderOptions = computed<CascaderOption[]>(() => {
    return buildCascaderOptions(upstreamNodes.value)
  })

  const getCurrentLevelOptions = (headerId: string): CascaderOption[] => {
    const activePath = activePathMap.value[headerId] || []
    if (activePath.length === 0) {
      return cascaderOptions.value
    }

    let currentOptions = cascaderOptions.value
    for (const pathValue of activePath) {
      const found = currentOptions.find(opt => opt.value === pathValue)
      if (found && found.children) {
        currentOptions = found.children
      } else {
        return []
      }
    }

    return currentOptions
  }

  const parseHeaders = (jsonString: string): HttpHeader[] => {
    if (!jsonString || jsonString.trim() === '' || jsonString === '{}') {
      return []
    }

    try {
      const parsed = JSON.parse(jsonString)
      if (typeof parsed !== 'object' || parsed === null) {
        return []
      }

      return Object.entries(parsed).map(([key, value]) => ({
        id: generateId('header'),
        key,
        value: String(value),
        valueType: 'fixed',
        fixedValue: String(value),
        isPreset: PRESET_HEADERS.some(p => p.key === key)
      }))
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

  const getValueSourceDisplay = (header: HttpHeader): string => {
    if (header.valueType === 'fixed') {
      return header.fixedValue || '输入固定值...'
    }
    if (header.sourceNodeId) {
      const node = upstreamNodes.value.find(n => n.id === header.sourceNodeId)
      if (node) {
        if (header.sourceFieldPath) {
          return `${node.label}.${header.sourceFieldPath}`
        }
        return node.label
      }
    }
    return '选择值来源...'
  }

  const hasValueSource = (header: HttpHeader): boolean => {
    if (header.valueType === 'fixed') {
      return !!header.fixedValue
    }
    return !!header.sourceNodeId
  }

  const existingKeys = computed(() => {
    return headers.value.map(h => h.key)
  })

  watch(
    () => props.modelValue,
    newValue => {
      const parsed = parseHeaders(newValue)
      const currentJson = headersToJson(headers.value)
      const newJson = headersToJson(parsed)
      if (currentJson !== newJson) {
        headers.value = parsed
      }
    },
    { immediate: true }
  )

  watch(
    headers,
    newHeaders => {
      const json = headersToJson(newHeaders)
      emit('update:modelValue', json)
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

  const toggleValueType = (id: string) => {
    const header = headers.value.find(h => h.id === id)
    if (header) {
      header.valueType = header.valueType === 'node' ? 'fixed' : 'node'
      if (header.valueType === 'node') {
        header.fixedValue = undefined
        header.sourceNodeId = ''
        header.sourceFieldPath = undefined
      } else {
        header.sourceNodeId = undefined
        header.sourceFieldPath = undefined
        header.fixedValue = ''
      }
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

  const isCustomHeader = (key: string) => {
    return key && !PRESET_HEADERS.some(p => p.key === key)
  }

  const handleOptionClick = (headerId: string, option: CascaderOption) => {
    const activePath = activePathMap.value[headerId] || []

    if (option.children && option.children.length > 0) {
      activePathMap.value[headerId] = [...activePath, option.value]
    } else {
      selectOption(headerId, option)
    }
  }

  const selectOption = (headerId: string, option: CascaderOption) => {
    const activePath = activePathMap.value[headerId] || []
    const nodeId = activePath[0] || option.value
    const fieldPath = activePath.length > 1 ? activePath[1] : option.value

    const header = headers.value.find(h => h.id === headerId)
    if (header) {
      header.sourceNodeId = nodeId
      header.sourceFieldPath = fieldPath
    }

    openPopoverId.value = null
    delete activePathMap.value[headerId]
  }

  const clearValueSource = (headerId: string) => {
    const header = headers.value.find(h => h.id === headerId)
    if (header) {
      header.sourceNodeId = ''
      header.sourceFieldPath = undefined
    }
  }

  const goBack = (headerId: string) => {
    const activePath = activePathMap.value[headerId] || []
    if (activePath.length > 0) {
      activePathMap.value[headerId] = activePath.slice(0, -1)
    }
  }

  const handlePopoverOpen = (headerId: string, isOpen: boolean) => {
    if (isOpen) {
      openPopoverId.value = headerId
      activePathMap.value[headerId] = []
    } else if (openPopoverId.value === headerId) {
      openPopoverId.value = null
      delete activePathMap.value[headerId]
    }
  }

  const getTypeLabel = (dataType: DataType): string => {
    const labels: Record<DataType, string> = {
      [DataType.STRING]: 'string',
      [DataType.NUMBER]: 'number',
      [DataType.BOOLEAN]: 'boolean',
      [DataType.OBJECT]: 'object',
      [DataType.ARRAY]: 'array',
      [DataType.ANY]: 'any',
      [DataType.NULL]: 'null',
      [DataType.UNDEFINED]: 'undefined',
      [DataType.FILE]: 'file'
    }
    return labels[dataType] || 'any'
  }

  const getTypeLabelClass = (dataType: DataType): string => {
    const classes: Record<DataType, string> = {
      [DataType.STRING]: 'bg-green-100 text-green-700',
      [DataType.NUMBER]: 'bg-blue-100 text-blue-700',
      [DataType.BOOLEAN]: 'bg-purple-100 text-purple-700',
      [DataType.OBJECT]: 'bg-orange-100 text-orange-700',
      [DataType.ARRAY]: 'bg-yellow-100 text-yellow-700',
      [DataType.ANY]: 'bg-gray-100 text-gray-700',
      [DataType.NULL]: 'bg-gray-100 text-gray-700',
      [DataType.UNDEFINED]: 'bg-gray-100 text-gray-700',
      [DataType.FILE]: 'bg-pink-100 text-pink-700'
    }
    return classes[dataType] || 'bg-gray-100 text-gray-700'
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
          <TableCell>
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
                :class="{ 'ring-red-200 ring-1': isDuplicateKey(header.id, header.key) }"
                @input="(e: Event) => updateHeaderKey(header.id, (e.target as HTMLInputElement).value)"
              />
              <div v-if="isDuplicateKey(header.id, header.key)" class="text-xs text-orange-500">键名重复</div>
            </div>
          </TableCell>
          <TableCell>
            <div>
              <div v-if="!header.isPreset" class="flex items-center gap-1">
                <button
                  type="button"
                  :class="cn('flex h-7 w-7 items-center justify-center rounded-md border shrink-0', header.valueType === 'fixed' ? 'bg-blue-50 border-blue-300 text-blue-600' : 'bg-transparent border-input text-muted-foreground')"
                  :title="header.valueType === 'node' ? '切换到固定值' : '切换到节点属性'"
                  @click="toggleValueType(header.id)"
                >
                  <Edit v-if="header.valueType === 'fixed'" class="w-3 h-3" />
                  <Link v-else class="w-3 h-3" />
                </button>

                <Input v-if="header.valueType === 'fixed'" :model-value="header.fixedValue" placeholder="输入固定值" class="h-7 text-xs flex-1" @input="(e: Event) => updateFixedValue(header.id, (e.target as HTMLInputElement).value)" />

                <Popover v-else :open="openPopoverId === header.id" @update:open="(isOpen: boolean) => handlePopoverOpen(header.id, isOpen)">
                  <PopoverTrigger as-child>
                    <button
                      type="button"
                      :class="
                        cn(
                          'flex h-7 w-full items-center justify-between whitespace-nowrap rounded-md border px-2 py-1 text-xs shadow-sm',
                          'hover:bg-accent hover:text-accent-foreground',
                          'focus:outline-none focus:ring-1 focus:ring-ring',
                          hasValueSource(header) ? 'border-blue-300 bg-blue-50/50 text-blue-700' : 'border-input bg-transparent text-muted-foreground'
                        )
                      "
                    >
                      <span class="truncate flex items-center gap-1">
                        <Link v-if="hasValueSource(header)" class="w-3 h-3" />
                        <span>{{ getValueSourceDisplay(header) }}</span>
                      </span>
                      <div class="flex items-center gap-1 shrink-0">
                        <button v-if="hasValueSource(header)" type="button" class="hover:bg-blue-100 rounded p-0.5" title="取消链接" @click.stop="clearValueSource(header.id)">
                          <Unlink class="w-3 h-3" />
                        </button>
                        <ChevronDown class="w-3 h-3 opacity-50" />
                      </div>
                    </button>
                  </PopoverTrigger>
                  <PopoverContent class="w-72 p-0" align="start">
                    <div class="p-2">
                      <div v-if="(activePathMap[header.id] || []).length > 0" class="flex items-center gap-1 px-2 py-1.5 text-sm text-muted-foreground border-b mb-2 cursor-pointer hover:bg-accent rounded" @click="goBack(header.id)">
                        <ChevronRight class="w-4 h-4 rotate-180" />
                        <span>返回上一级</span>
                      </div>

                      <div class="max-h-48 overflow-y-auto">
                        <div v-for="option in getCurrentLevelOptions(header.id)" :key="option.value" :class="cn('flex items-center justify-between px-2 py-1.5 text-sm rounded cursor-pointer', 'hover:bg-accent hover:text-accent-foreground')" @click="handleOptionClick(header.id, option)">
                          <div class="flex items-center gap-2 flex-1 min-w-0">
                            <span class="truncate">{{ option.label }}</span>
                            <span v-if="option.dataType" :class="cn('px-1.5 py-0.5 text-xs rounded shrink-0', getTypeLabelClass(option.dataType))">
                              {{ getTypeLabel(option.dataType) }}
                            </span>
                          </div>
                          <ChevronRight v-if="option.children && option.children.length > 0" class="w-4 h-4 opacity-50 shrink-0" />
                        </div>
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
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
