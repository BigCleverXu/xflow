<script setup lang="ts">
  import { ref, computed, watch } from 'vue'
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

  export interface HttpHeader {
    id: string
    key: string
    value: string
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
      key: 'Authorization',
      label: 'Authorization',
      description: '认证信息'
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
      description: '用户代理'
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
  }

  const props = defineProps<Props>()

  const emit = defineEmits<{
    (e: 'update:modelValue', value: string): void
  }>()

  const headers = ref<HttpHeader[]>([])
  const editingId = ref<string | null>(null)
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

      return Object.entries(parsed).map(([key, value]) => ({
        id: generateId('header'),
        key,
        value: String(value),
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
        obj[h.key] = h.value
      }
    })
    return JSON.stringify(obj)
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
      value: '',
      isPreset: false
    }
    headers.value.push(newHeader)
    editingId.value = newHeader.id
  }

  const deleteHeader = (id: string) => {
    const index = headers.value.findIndex(h => h.id === id)
    if (index !== -1) {
      headers.value.splice(index, 1)
    }
  }

  const startEdit = (id: string) => {
    editingId.value = id
  }

  const finishEdit = () => {
    editingId.value = null
    showValueDropdown.value = null
  }

  const updateHeaderKey = (id: string, key: string) => {
    const header = headers.value.find(h => h.id === id)
    if (header) {
      header.key = key
      header.isPreset = PRESET_HEADERS.some(p => p.key === key)
    }
  }

  const updateHeaderValue = (id: string, value: string) => {
    const header = headers.value.find(h => h.id === id)
    if (header) {
      header.value = value
    }
  }

  const selectPresetKey = (id: string, presetKey: string) => {
    const header = headers.value.find(h => h.id === id)
    const preset = PRESET_HEADERS.find(p => p.key === presetKey)
    if (header && preset) {
      header.key = preset.key
      header.value = preset.presetValues?.[0] || ''
      header.isPreset = true
    }
  }

  const selectPresetValue = (id: string, value: string) => {
    const header = headers.value.find(h => h.id === id)
    if (header) {
      header.value = value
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
</script>

<template>
  <div class="headers-editor space-y-3">
    <div class="flex items-center justify-between">
      <h4 class="text-sm font-medium">请求头配置</h4>
      <Button variant="outline" size="sm" class="h-7 text-xs" @click="addHeader">
        <Plus class="w-3 h-3 mr-1" />
        添加请求头
      </Button>
    </div>

    <div v-if="headers.length === 0" class="text-sm text-gray-500 py-4 text-center border border-dashed rounded-lg">暂无请求头配置，点击上方按钮添加</div>

    <Table v-else class="border rounded-lg">
      <TableHeader>
        <TableRow class="bg-gray-50 hover:bg-gray-50">
          <TableHead class="w-[35%]">键名</TableHead>
          <TableHead class="w-[55%]">值</TableHead>
          <TableHead class="w-[10%] text-center">操作</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="header in headers" :key="header.id" :class="editingId === header.id ? 'bg-blue-50/50' : ''">
          <TableCell>
            <div v-if="editingId === header.id" class="space-y-1">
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
            <div v-else class="flex items-center gap-1">
              <span class="text-sm font-medium">{{ header.key || '未设置' }}</span>
              <span v-if="isCustomHeader(header.key)" class="px-1 py-0.5 text-xs bg-blue-50 text-blue-600 rounded"> 自定义 </span>
            </div>
          </TableCell>
          <TableCell>
            <div v-if="editingId === header.id">
              <div v-if="getCurrentPreset(header.key)?.presetValues" class="relative">
                <Input :model-value="header.value" placeholder="请求头值" class="h-7 text-xs pr-8" @input="(e: Event) => updateHeaderValue(header.id, (e.target as HTMLInputElement).value)" />
                <button type="button" class="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-gray-100" @click="showValueDropdown = showValueDropdown === header.id ? null : header.id">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-400"><path d="m6 9 6 6 6-6" /></svg>
                </button>
                <div v-if="showValueDropdown === header.id" class="absolute top-full left-0 right-0 mt-1 bg-white border rounded-md shadow-lg z-50 max-h-32 overflow-y-auto">
                  <button v-for="pv in getCurrentPreset(header.key)?.presetValues" :key="pv" type="button" class="w-full px-2 py-1.5 text-left text-xs hover:bg-gray-100 transition-colors" @click="selectPresetValue(header.id, pv)">
                    {{ pv }}
                  </button>
                </div>
              </div>
              <Input v-else :model-value="header.value" placeholder="请求头值" class="h-7 text-xs" @input="(e: Event) => updateHeaderValue(header.id, (e.target as HTMLInputElement).value)" />
            </div>
            <span v-else class="text-sm text-gray-600 truncate block max-w-[200px]">{{ header.value || '未设置值' }}</span>
          </TableCell>
          <TableCell>
            <div class="flex items-center justify-center gap-1">
              <Button v-if="editingId === header.id" variant="ghost" size="sm" class="h-6 text-xs px-2" @click="finishEdit"> 完成 </Button>
              <Button v-else variant="ghost" size="sm" class="h-6 text-xs px-2" @click="startEdit(header.id)"> 编辑 </Button>
              <Button variant="ghost" size="icon-sm" class="h-6 w-6 text-muted-foreground hover:text-destructive" @click="deleteHeader(header.id)">
                <Trash2 class="w-3 h-3" />
              </Button>
            </div>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>

    <p class="text-xs text-gray-500">配置HTTP请求头，支持预设常用请求头或自定义键值对</p>
  </div>
</template>
