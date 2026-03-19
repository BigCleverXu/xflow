<script setup lang="ts">
import type { BodyParamMapping, ValueSource } from '@/types/model/node'
import { DataType } from '@/types/model/node'
import { computed, ref, watch } from 'vue'
import { Plus, Trash2 } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { generateId } from '@/utils/typeUtils'
import ValueSourceSelector from '@/components/selectors/ValueSourceSelector.vue'
import { HTTP_CONTENT_TYPES, type BodyContentType } from '@/config/httpConfig'
import { getParamError } from '@/utils/validationUtils'
import JsonEditorWithRef from '@/components/ui/monaco-editor/JsonEditorWithRef.vue'

interface Props {
  modelValue: BodyParamMapping[]
  lf: any
  nodeId: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: BodyParamMapping[]): void
}>()

const selectedContentType = ref<BodyContentType>('json')

const params = computed({
  get: () => props.modelValue || [],
  set: (value) => emit('update:modelValue', value),
})

const getParamErrorMsg = (param: BodyParamMapping): string | undefined => {
  return getParamError(params.value, param)
}

const validate = () => {
  const errors: string[] = []
  params.value.forEach((param, index) => {
    if (param.valueType === 'fixed') {
      if (!param.fixedValue?.trim()) {
        errors.push(`第${index + 1}行: 请输入固定值`)
      }
    } else {
      if (!param.sourceNodeId) {
        errors.push(`第${index + 1}行: 请选择值来源`)
      }
    }
  })
  return { valid: errors.length === 0, errors }
}

defineExpose({
  validate,
})

const addParam = () => {
  const newParam: BodyParamMapping = {
    id: generateId('bodyParam'),
    key: '',
    valueType: 'node',
    sourceNodeId: '',
    sourceFieldPath: undefined,
    fixedValue: undefined,
  }
  params.value = [...params.value, newParam]
}

const deleteParam = (id: string) => {
  params.value = params.value.filter((p) => p.id !== id)
}

const updateKey = (id: string, key: string) => {
  params.value = params.value.map((p) => (p.id === id ? { ...p, key } : p))
}

const getValueSource = (param: BodyParamMapping): ValueSource => ({
  valueType: param.valueType,
  sourceNodeId: param.sourceNodeId,
  sourceFieldPath: param.sourceFieldPath,
  fixedValue: param.fixedValue,
})

const updateValueSource = (id: string, valueSource: ValueSource) => {
  params.value = params.value.map((p) =>
    p.id === id
      ? {
          ...p,
          valueType: valueSource.valueType,
          sourceNodeId: valueSource.sourceNodeId,
          sourceFieldPath: valueSource.sourceFieldPath,
          fixedValue: valueSource.fixedValue,
        }
      : p,
  )
}

const getContentTypeDescription = computed(() => {
  const option = HTTP_CONTENT_TYPES.find(
    (o) => o.value === selectedContentType.value,
  )
  return option?.description || ''
})

const jsonContent = ref('')
const jsonError = ref<string | null>(null)

const bodyParamsToJson = (): string => {
  if (params.value.length === 0) {
    return '{}'
  }
  const obj: Record<string, any> = {}
  for (const param of params.value) {
    if (param.key) {
      if (param.valueType === 'fixed') {
        let val: any = param.fixedValue
        if (typeof val === 'string' && val.startsWith('[')) {
          try {
            val = JSON.parse(val)
          } catch {
            // keep as string if parse fails
          }
        } else if (typeof val === 'string' && val.startsWith('{')) {
          try {
            val = JSON.parse(val)
          } catch {
            // keep as string if parse fails
          }
        }
        obj[param.key] = val
      } else if (param.sourceNodeId) {
        obj[param.key] =
          `{{${param.sourceNodeId}${param.sourceFieldPath ? '.' + param.sourceFieldPath : ''}}}`
      }
    }
  }
  return JSON.stringify(obj, null, 2)
}

watch(
  () => selectedContentType.value,
  (newType, oldType) => {
    if (oldType && newType !== oldType) {
      params.value = []
      emit('update:modelValue', [])
    }
    if (newType === 'json') {
      jsonContent.value = bodyParamsToJson()
      jsonError.value = null
    }
  },
  { immediate: true },
)

const updateJsonContent = (value: string) => {
  jsonContent.value = value
  if (!value.trim()) {
    emit('update:modelValue', [])
    jsonError.value = null
    return
  }
  try {
    const parsed = JSON.parse(value)
    const newParams: BodyParamMapping[] = []
    for (const [key, val] of Object.entries(parsed)) {
      const param: BodyParamMapping = {
        id: generateId('bodyParam'),
        key,
        valueType: 'fixed',
        sourceNodeId: '',
        sourceFieldPath: undefined,
        fixedValue: '',
      }
      if (Array.isArray(val)) {
        param.valueType = 'fixed'
        param.fixedValue = JSON.stringify(val)
      } else if (typeof val === 'string') {
        if (val.startsWith('{{') && val.endsWith('}}')) {
          const inner = val.slice(2, -2)
          const dotIndex = inner.indexOf('.')
          if (dotIndex > 0) {
            param.valueType = 'node'
            param.sourceNodeId = inner.slice(0, dotIndex)
            param.sourceFieldPath = inner.slice(dotIndex + 1)
            param.fixedValue = undefined
          } else {
            param.valueType = 'node'
            param.sourceNodeId = inner
            param.sourceFieldPath = undefined
            param.fixedValue = undefined
          }
        } else {
          param.fixedValue = val
        }
      } else if (typeof val === 'object' && val !== null) {
        param.valueType = 'fixed'
        param.fixedValue = JSON.stringify(val)
      } else {
        param.fixedValue = String(val)
      }
      newParams.push(param)
    }
    emit('update:modelValue', newParams)
    jsonError.value = null
  } catch {
    jsonError.value = 'JSON格式无效'
  }
}

const handleJsonValidate = (errors: any[]) => {
  if (errors && errors.length > 0) {
    jsonError.value = errors[0]?.message || 'JSON格式错误'
  } else {
    jsonError.value = null
  }
}
</script>

<template>
  <div class="body-params-editor space-y-3">
    <div
      class="flex flex-col sm:flex-row sm:items-center justify-between gap-2"
    >
      <h4 class="text-sm font-medium">请求体参数配置</h4>
      <Button
        v-if="selectedContentType !== 'json'"
        variant="outline"
        size="sm"
        class="h-7 text-xs"
        @click="addParam"
      >
        <Plus class="w-3 h-3 mr-1" />
        添加参数
      </Button>
    </div>

    <div
      class="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 p-3 bg-gray-50 rounded-lg border"
    >
      <span class="text-xs text-gray-600 font-medium shrink-0">内容类型</span>
      <Select v-model="selectedContentType">
        <SelectTrigger class="h-8 w-full sm:w-[200px] text-sm bg-white">
          <SelectValue placeholder="选择内容类型" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            v-for="option in HTTP_CONTENT_TYPES"
            :key="option.value"
            :value="option.value"
          >
            <div class="flex items-center gap-2">
              <component :is="option.icon" class="w-4 h-4 text-gray-500" />
              <span>{{ option.label }}</span>
            </div>
          </SelectItem>
        </SelectContent>
      </Select>
      <span class="text-xs text-gray-400 hidden sm:inline">{{
        getContentTypeDescription
      }}</span>
    </div>

    <div
      v-if="params.length === 0 && selectedContentType !== 'json'"
      class="text-sm text-gray-500 py-4 text-center border border-dashed rounded-lg"
    >
      暂无请求体参数，点击上方按钮添加
    </div>

    <template v-else-if="selectedContentType === 'json'">
      <div class="space-y-2">
        <JsonEditorWithRef
          v-model="jsonContent"
          :lf="lf"
          :node-id="nodeId"
          language="json"
          :allowed-data-types="[
            DataType.STRING,
            DataType.NUMBER,
            DataType.BOOLEAN,
            DataType.OBJECT,
            DataType.ARRAY,
          ]"
          min-height="200px"
          max-height="400px"
          @update:model-value="updateJsonContent"
          @validate="handleJsonValidate"
        />
        <p v-if="jsonError" class="text-xs text-red-500">{{ jsonError }}</p>
        <p class="text-xs text-gray-500">
          提示：使用JSON编辑器直接编辑请求体内容，支持引用上游节点（点击工具栏中的
          <span class="inline-flex items-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="mx-0.5"
            >
              <line x1="6" x2="6" y1="3" y2="15" />
              <circle cx="18" cy="6" r="3" />
              <circle cx="6" cy="18" r="3" />
              <path d="M18 9a9 9 0 0 1-9 9" />
            </svg>
          </span>
          图标）
        </p>
      </div>
    </template>

    <template v-else>
      <Table class="hidden sm:table border rounded-lg">
        <TableHeader>
          <TableRow class="bg-gray-50 hover:bg-gray-50">
            <TableHead class="w-[35%]">
              <div class="flex items-center gap-1">
                <span>键名</span>
                <span
                  v-if="selectedContentType === 'form-data'"
                  class="text-xs text-gray-400"
                  >(支持文件)</span
                >
              </div>
            </TableHead>
            <TableHead class="w-[55%]">值</TableHead>
            <TableHead class="w-[10%] text-center">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="param in params" :key="param.id">
            <TableCell class="align-top py-2">
              <div class="space-y-1">
                <div class="flex items-center gap-2">
                  <Input
                    :model-value="param.key"
                    placeholder="输入参数名称"
                    class="h-8 text-sm flex-1"
                    :class="{
                      'ring-1 ring-red-300 border-red-300':
                        getParamErrorMsg(param),
                    }"
                    @input="
                      (e: Event) =>
                        updateKey(
                          param.id,
                          (e.target as HTMLInputElement).value,
                        )
                    "
                  />
                  <span
                    v-if="selectedContentType === 'form-data'"
                    class="shrink-0 px-1.5 py-0.5 text-[10px] bg-blue-100 text-blue-600 rounded border border-blue-200"
                  >
                    TEXT
                  </span>
                </div>
                <p
                  v-if="getParamErrorMsg(param)"
                  class="text-xs font-medium text-red-500"
                >
                  {{ getParamErrorMsg(param) }}
                </p>
              </div>
            </TableCell>
            <TableCell class="align-top py-2">
              <ValueSourceSelector
                :model-value="getValueSource(param)"
                :lf="lf"
                :node-id="nodeId"
                placeholder="选择值来源..."
                @update:model-value="
                  (valueSource: ValueSource) =>
                    updateValueSource(param.id, valueSource)
                "
              />
            </TableCell>
            <TableCell class="align-top py-2">
              <div class="flex items-center justify-center">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  class="h-6 w-6 text-muted-foreground hover:text-destructive"
                  @click="deleteParam(param.id)"
                >
                  <Trash2 class="w-3 h-3" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>

      <div class="sm:hidden space-y-3">
        <div
          v-for="param in params"
          :key="param.id"
          class="border rounded-lg p-3 space-y-3"
        >
          <div class="space-y-1">
            <label class="text-xs font-medium text-gray-500">键名</label>
            <div class="flex items-center gap-2">
              <Input
                :model-value="param.key"
                placeholder="输入参数名称"
                class="h-8 text-sm flex-1"
                :class="{
                  'ring-1 ring-red-300 border-red-300': getParamErrorMsg(param),
                }"
                @input="
                  (e: Event) =>
                    updateKey(param.id, (e.target as HTMLInputElement).value)
                "
              />
              <span
                v-if="selectedContentType === 'form-data'"
                class="shrink-0 px-1.5 py-0.5 text-[10px] bg-blue-100 text-blue-600 rounded border border-blue-200"
              >
                TEXT
              </span>
            </div>
            <p
              v-if="getParamErrorMsg(param)"
              class="text-xs font-medium text-red-500"
            >
              {{ getParamErrorMsg(param) }}
            </p>
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-gray-500">值</label>
            <ValueSourceSelector
              :model-value="getValueSource(param)"
              :lf="lf"
              :node-id="nodeId"
              placeholder="选择值来源..."
              @update:model-value="
                (valueSource: ValueSource) =>
                  updateValueSource(param.id, valueSource)
              "
            />
          </div>
          <div class="flex justify-end">
            <Button
              variant="ghost"
              size="icon-sm"
              class="h-6 w-6 text-muted-foreground hover:text-destructive"
              @click="deleteParam(param.id)"
            >
              <Trash2 class="w-3 h-3" />
            </Button>
          </div>
        </div>
      </div>
    </template>

    <div class="text-xs text-gray-500 space-y-1">
      <p>配置HTTP请求体参数，参数值来源于上游节点的输出属性</p>
      <p v-if="selectedContentType === 'form-data'" class="text-gray-400">
        提示：支持文件上传，值来源可选择文件节点
      </p>
      <p v-else class="text-gray-400">提示：键值对将以 URL 编码格式发送</p>
    </div>
  </div>
</template>
