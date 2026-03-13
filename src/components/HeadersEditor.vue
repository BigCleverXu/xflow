<script setup lang="ts">
import { headerKeySchema } from '@/schemas/httpParamsSchema'
import { generateId } from '@/utils/typeUtils'
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-vue-next'
import { computed, ref, toRef, watch } from 'vue'
import Button from './ui/button/Button.vue'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from './ui/collapsible'
import Input from './ui/input/Input.vue'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table'
import ValueSourceSelector from './ValueSourceSelector.vue'
import {
  HTTP_PRESET_HEADERS,
  isPresetHeaderKey,
  getPresetHeader,
} from '@/config/httpConfig'
import type { PresetHeader } from '@/config/httpConfig'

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
const isPresetSectionOpen = ref(true)
const showPresetSelector = ref(false)

const presetHeaders = computed(() =>
  headers.value.filter((h) => h.isPreset && isPresetHeaderKey(h.key)),
)
const customHeaders = computed(() =>
  headers.value.filter((h) => !h.isPreset || !isPresetHeaderKey(h.key)),
)

const availablePresets = computed(() => {
  const usedKeys = new Set(presetHeaders.value.map((h) => h.key))
  return HTTP_PRESET_HEADERS.filter((p) => !usedKeys.has(p.key))
})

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
        const fieldPath =
          fieldParts.length > 0 ? fieldParts.join('.') : undefined

        return {
          id: generateId('header'),
          key,
          valueType: 'node' as const,
          sourceNodeId: nodeId,
          sourceFieldPath: fieldPath,
          isPreset: isPresetHeaderKey(key),
        }
      }

      return {
        id: generateId('header'),
        key,
        valueType: 'fixed' as const,
        fixedValue: strValue,
        isPreset: isPresetHeaderKey(key),
      }
    })
  } catch {
    return []
  }
}

const headersToJson = (headerList: HttpHeader[]): string => {
  const obj: Record<string, string> = {}
  headerList.forEach((h) => {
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
    fixedValue: header.fixedValue,
  }
}

const updateHeaderValueSource = (id: string, valueSource: ValueSource) => {
  const header = headers.value.find((h) => h.id === id)
  if (header) {
    header.valueType = valueSource.valueType
    header.sourceNodeId = valueSource.sourceNodeId
    header.sourceFieldPath = valueSource.sourceFieldPath
    header.fixedValue = valueSource.fixedValue
  }
}

watch(
  () => props.modelValue,
  (newValue) => {
    const inputArray = Array.isArray(newValue)
      ? newValue
      : parseHeaders(newValue || '{}')
    const currentJson = headersToJson(headers.value)
    const newJson = headersToJson(inputArray)
    if (currentJson !== newJson) {
      headers.value = inputArray
    }
  },
  { immediate: true },
)

watch(
  headers,
  (newHeaders) => {
    emit('update:modelValue', newHeaders)
  },
  { deep: true },
)

const addHeader = () => {
  const newHeader: HttpHeader = {
    id: generateId('header'),
    key: '',
    valueType: 'fixed',
    fixedValue: '',
    isPreset: false,
  }
  headers.value.push(newHeader)
}

const addPresetHeader = (preset: PresetHeader) => {
  const newHeader: HttpHeader = {
    id: generateId('header'),
    key: preset.key,
    valueType: 'fixed',
    fixedValue: preset.presetValues?.[0] || '',
    isPreset: true,
  }
  headers.value.push(newHeader)
  showPresetSelector.value = false
}

const deleteHeader = (id: string) => {
  const index = headers.value.findIndex((h) => h.id === id)
  if (index !== -1) {
    headers.value.splice(index, 1)
  }
}

const updateHeaderKey = (id: string, key: string) => {
  const header = headers.value.find((h) => h.id === id)
  if (header) {
    header.key = key
    header.isPreset = isPresetHeaderKey(key)
  }
}

const updateFixedValue = (id: string, value: string) => {
  const header = headers.value.find((h) => h.id === id)
  if (header) {
    header.fixedValue = value
  }
}

const selectPresetValue = (id: string, value: string) => {
  const header = headers.value.find((h) => h.id === id)
  if (header) {
    header.fixedValue = value
  }
  showValueDropdown.value = null
}

const isDuplicateKey = (id: string, key: string) => {
  if (!key) return false
  return headers.value.filter((h) => h.key === key && h.id !== id).length > 0
}

const getKeyError = (key: string): string | undefined => {
  if (!key || key.trim() === '') {
    return '参数key不能为空'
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
    <div
      class="flex flex-col sm:flex-row sm:items-center justify-between gap-2"
    >
      <h4 class="text-sm font-medium">请求头参数配置</h4>
      <div class="flex items-center gap-2 flex-wrap">
        <div v-if="availablePresets.length > 0" class="relative">
          <Button
            variant="outline"
            size="sm"
            class="h-7 text-xs"
            @click="showPresetSelector = !showPresetSelector"
          >
            <Sparkles class="w-3 h-3 mr-1" />
            快速添加预设
          </Button>
          <div
            v-if="showPresetSelector"
            class="absolute right-0 top-full mt-1 bg-white border rounded-md shadow-lg z-50 min-w-[200px] max-h-64 overflow-y-auto"
          >
            <div class="p-1">
              <button
                v-for="preset in availablePresets"
                :key="preset.key"
                type="button"
                class="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 rounded transition-colors"
                @click="addPresetHeader(preset)"
              >
                <div class="font-medium">{{ preset.label }}</div>
                <div class="text-xs text-gray-500">
                  {{ preset.description }}
                </div>
              </button>
            </div>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          class="h-7 text-xs"
          @click="addHeader"
        >
          <Plus class="w-3 h-3 mr-1" />
          添加请求头
        </Button>
      </div>
    </div>

    <div
      v-if="headers.length === 0"
      class="text-sm text-gray-500 py-4 text-center border border-dashed rounded-lg"
    >
      暂无请求头配置，点击上方按钮添加
    </div>

    <template v-else>
      <Collapsible
        v-if="presetHeaders.length > 0"
        v-model:open="isPresetSectionOpen"
        class="border rounded-lg"
      >
        <CollapsibleTrigger
          class="flex items-center justify-between w-full px-3 py-2 bg-gray-50 hover:bg-gray-100 transition-colors rounded-lg"
        >
          <div class="flex items-center gap-2">
            <component
              :is="isPresetSectionOpen ? ChevronDown : ChevronRight"
              class="w-4 h-4 text-gray-500"
            />
            <span class="text-sm font-medium">预设请求头</span>
            <span class="text-xs text-gray-500"
              >({{ presetHeaders.length }})</span
            >
          </div>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <Table class="hidden sm:table border-t-0 rounded-t-none">
            <TableHeader>
              <TableRow class="bg-gray-50/50 hover:bg-gray-50/50">
                <TableHead class="w-[30%]">键名</TableHead>
                <TableHead class="w-[60%]">值</TableHead>
                <TableHead class="w-[10%] text-center">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="header in presetHeaders" :key="header.id">
                <TableCell class="align-top">
                  <div class="space-y-1">
                    <div class="flex items-center gap-2">
                      <span class="text-sm font-medium text-gray-700">{{
                        header.key
                      }}</span>
                      <span class="text-xs text-gray-400">{{
                        getPresetHeader(header.key)?.description
                      }}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell class="align-top">
                  <div
                    v-if="getPresetHeader(header.key)?.presetValues"
                    class="relative"
                  >
                    <Input
                      :model-value="header.fixedValue"
                      placeholder="请求头值"
                      class="h-8 text-sm pr-8"
                      @input="
                        (e: Event) =>
                          updateFixedValue(
                            header.id,
                            (e.target as HTMLInputElement).value,
                          )
                      "
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      class="absolute right-1 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-gray-100"
                      @click="
                        showValueDropdown =
                          showValueDropdown === header.id ? null : header.id
                      "
                    >
                      <ChevronDown class="w-3.5 h-3.5 text-gray-400" />
                    </Button>
                    <div
                      v-if="showValueDropdown === header.id"
                      class="absolute top-full left-0 right-0 mt-1 bg-white border rounded-md shadow-lg z-50 max-h-32 overflow-y-auto"
                    >
                      <Button
                        v-for="pv in getPresetHeader(header.key)?.presetValues"
                        :key="pv"
                        type="button"
                        variant="ghost"
                        size="sm"
                        class="w-full px-2 py-1.5 justify-start text-xs hover:bg-gray-100 transition-colors"
                        @click="selectPresetValue(header.id, pv)"
                      >
                        {{ pv }}
                      </Button>
                    </div>
                  </div>
                  <Input
                    v-else
                    :model-value="header.fixedValue"
                    placeholder="请求头值"
                    class="h-8 text-sm"
                    @input="
                      (e: Event) =>
                        updateFixedValue(
                          header.id,
                          (e.target as HTMLInputElement).value,
                        )
                    "
                  />
                </TableCell>
                <TableCell class="align-top">
                  <div class="flex items-center justify-center">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      class="h-6 w-6 text-muted-foreground hover:text-destructive"
                      @click="deleteHeader(header.id)"
                    >
                      <Trash2 class="w-3 h-3" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
          <div class="sm:hidden divide-y border-t">
            <div
              v-for="header in presetHeaders"
              :key="header.id"
              class="p-3 space-y-3"
            >
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="text-sm font-medium text-gray-700">{{
                    header.key
                  }}</span>
                  <span class="text-xs text-gray-400">{{
                    getPresetHeader(header.key)?.description
                  }}</span>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  class="h-6 w-6 text-muted-foreground hover:text-destructive"
                  @click="deleteHeader(header.id)"
                >
                  <Trash2 class="w-3 h-3" />
                </Button>
              </div>
              <div class="space-y-1">
                <label class="text-xs font-medium text-gray-500">值</label>
                <div
                  v-if="getPresetHeader(header.key)?.presetValues"
                  class="relative"
                >
                  <Input
                    :model-value="header.fixedValue"
                    placeholder="请求头值"
                    class="h-8 text-sm pr-8"
                    @input="
                      (e: Event) =>
                        updateFixedValue(
                          header.id,
                          (e.target as HTMLInputElement).value,
                        )
                    "
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    class="absolute right-1 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-gray-100"
                    @click="
                      showValueDropdown =
                        showValueDropdown === header.id ? null : header.id
                    "
                  >
                    <ChevronDown class="w-3.5 h-3.5 text-gray-400" />
                  </Button>
                  <div
                    v-if="showValueDropdown === header.id"
                    class="absolute top-full left-0 right-0 mt-1 bg-white border rounded-md shadow-lg z-50 max-h-32 overflow-y-auto"
                  >
                    <Button
                      v-for="pv in getPresetHeader(header.key)?.presetValues"
                      :key="pv"
                      type="button"
                      variant="ghost"
                      size="sm"
                      class="w-full px-2 py-1.5 justify-start text-xs hover:bg-gray-100 transition-colors"
                      @click="selectPresetValue(header.id, pv)"
                    >
                      {{ pv }}
                    </Button>
                  </div>
                </div>
                <Input
                  v-else
                  :model-value="header.fixedValue"
                  placeholder="请求头值"
                  class="h-8 text-sm"
                  @input="
                    (e: Event) =>
                      updateFixedValue(
                        header.id,
                        (e.target as HTMLInputElement).value,
                      )
                  "
                />
              </div>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>

      <div v-if="customHeaders.length > 0">
        <div
          v-if="presetHeaders.length > 0"
          class="flex items-center gap-2 mb-2"
        >
          <span class="text-sm font-medium">自定义请求头</span>
          <span class="text-xs text-gray-500"
            >({{ customHeaders.length }})</span
          >
        </div>
        <Table class="hidden sm:table border rounded-lg">
          <TableHeader>
            <TableRow class="bg-gray-50 hover:bg-gray-50">
              <TableHead class="w-[30%]">键名</TableHead>
              <TableHead class="w-[60%]">值</TableHead>
              <TableHead class="w-[10%] text-center">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="header in customHeaders" :key="header.id">
              <TableCell class="align-top">
                <div class="space-y-1">
                  <Input
                    :model-value="header.key"
                    placeholder="请求头名称"
                    class="h-8 text-sm"
                    :class="{
                      'ring-1 ring-red-300 border-red-300':
                        getHeaderError(header),
                    }"
                    @input="
                      (e: Event) =>
                        updateHeaderKey(
                          header.id,
                          (e.target as HTMLInputElement).value,
                        )
                    "
                  />
                  <p
                    v-if="getHeaderError(header)"
                    class="text-xs font-medium text-red-500"
                  >
                    {{ getHeaderError(header) }}
                  </p>
                </div>
              </TableCell>
              <TableCell class="align-top">
                <ValueSourceSelector
                  :model-value="headerToValueSource(header)"
                  :lf="lf"
                  :node-id="nodeId || ''"
                  placeholder="输入固定值..."
                  class="h-8"
                  @update:model-value="
                    (valueSource: ValueSource) =>
                      updateHeaderValueSource(header.id, valueSource)
                  "
                />
              </TableCell>
              <TableCell class="align-top">
                <div class="flex items-center justify-center">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    class="h-6 w-6 text-muted-foreground hover:text-destructive"
                    @click="deleteHeader(header.id)"
                  >
                    <Trash2 class="w-3 h-3" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <div class="sm:hidden divide-y border rounded-lg">
          <div
            v-for="header in customHeaders"
            :key="header.id"
            class="p-3 space-y-3"
          >
            <div class="space-y-1">
              <label class="text-xs font-medium text-gray-500">键名</label>
              <Input
                :model-value="header.key"
                placeholder="请求头名称"
                class="h-8 text-sm"
                :class="{
                  'ring-1 ring-red-300 border-red-300': getHeaderError(header),
                }"
                @input="
                  (e: Event) =>
                    updateHeaderKey(
                      header.id,
                      (e.target as HTMLInputElement).value,
                    )
                "
              />
              <p
                v-if="getHeaderError(header)"
                class="text-xs font-medium text-red-500"
              >
                {{ getHeaderError(header) }}
              </p>
            </div>
            <div class="space-y-1">
              <label class="text-xs font-medium text-gray-500">值</label>
              <ValueSourceSelector
                :model-value="headerToValueSource(header)"
                :lf="lf"
                :node-id="nodeId || ''"
                placeholder="输入固定值..."
                class="h-8"
                @update:model-value="
                  (valueSource: ValueSource) =>
                    updateHeaderValueSource(header.id, valueSource)
                "
              />
            </div>
            <div class="flex justify-end">
              <Button
                variant="ghost"
                size="icon-sm"
                class="h-6 w-6 text-muted-foreground hover:text-destructive"
                @click="deleteHeader(header.id)"
              >
                <Trash2 class="w-3 h-3" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </template>

    <div class="text-xs text-gray-500 space-y-1">
      <p><strong>预设请求头</strong>：常用HTTP请求头，可快速选择预设值</p>
      <p>
        <strong>自定义请求头</strong
        >：输入任意请求头名称，值可选择上游节点属性或输入固定值
      </p>
    </div>
  </div>
</template>
