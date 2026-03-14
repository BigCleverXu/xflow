<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MonacoEditor } from '@/components/ui/monaco-editor'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import type { InputVariable } from '@/types/model/node'
import { DataType } from '@/types/model/node'
import { getTypeLabelCn, getTypeStyle } from '@/utils/dataTypeHelpers'
import {
  Braces,
  ChevronRight,
  CircleAlert,
  FileText,
  Hash,
  Play,
  ToggleLeft,
  Type,
  Variable,
  X,
} from 'lucide-vue-next'
import { computed, ref, watch } from 'vue'

interface Props {
  open: boolean
  variables: InputVariable[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'confirm', variables: InputVariable[]): void
  (e: 'cancel'): void
}>()

const localVariables = ref<InputVariable[]>([])
const jsonErrors = ref<Record<string, string>>({})
const expandedVariables = ref<Set<string>>(new Set())

watch(
  () => props.variables,
  (newVariables) => {
    localVariables.value = newVariables.map((v) => ({
      ...v,
      value: '',
      children: v.children?.map((c) => ({
        ...c,
        value: '',
      })),
    }))
    jsonErrors.value = {}
  },
  { immediate: true, deep: true },
)

const isVariableValid = (variable: InputVariable): boolean => {
  if (!variable.required) {
    return true
  }

  const value = variable.value

  if (value === undefined || value === null || value === '') {
    return false
  }

  if (variable.type === DataType.OBJECT || variable.type === DataType.ARRAY) {
    if (jsonErrors.value[variable.id]) {
      return false
    }
  }

  return true
}

const isValid = computed(() => {
  for (const variable of localVariables.value) {
    if (!isVariableValid(variable)) {
      return false
    }
    if (variable.children) {
      for (const child of variable.children) {
        if (!isVariableValid(child)) {
          return false
        }
      }
    }
  }
  return true
})

const handleValueChange = (variable: InputVariable, value: any) => {
  variable.value = value

  if (variable.type === DataType.OBJECT || variable.type === DataType.ARRAY) {
    if (value && value.trim() !== '') {
      try {
        JSON.parse(value)
        delete jsonErrors.value[variable.id]
      } catch {
        jsonErrors.value[variable.id] = 'JSON 格式无效'
      }
    } else {
      delete jsonErrors.value[variable.id]
    }
  }
}

const handleBooleanChange = (variable: InputVariable, value: unknown) => {
  if (value === '' || value === undefined || value === null) {
    variable.value = ''
  } else {
    variable.value = String(value) === 'true'
  }
}

const handleConfirm = () => {
  if (!isValid.value) {
    return
  }

  const processedVariables = localVariables.value.map((v) => {
    let processedValue = v.value

    if (
      (v.type === DataType.OBJECT || v.type === DataType.ARRAY) &&
      typeof v.value === 'string' &&
      v.value.trim() !== ''
    ) {
      try {
        processedValue = JSON.parse(v.value)
      } catch {
        processedValue = v.value
      }
    }

    if (v.type === DataType.NUMBER && typeof v.value === 'string') {
      const num = Number(v.value)
      if (!isNaN(num)) {
        processedValue = num
      }
    }

    return {
      ...v,
      value: processedValue,
    }
  })

  emit('confirm', processedVariables)

  localVariables.value = localVariables.value.map((v) => ({
    ...v,
    value: '',
    children: v.children?.map((c) => ({
      ...c,
      value: '',
    })),
  }))
  jsonErrors.value = {}

  emit('update:open', false)
}

const handleCancel = () => {
  emit('cancel')
  emit('update:open', false)
}

const handleOpenChange = (isOpen: boolean) => {
  emit('update:open', isOpen)
  if (!isOpen) {
    emit('cancel')
  }
}

const PLACEHOLDER_MAP: Record<DataType, string> = {
  [DataType.STRING]: '请输入字符串',
  [DataType.NUMBER]: '请输入数字',
  [DataType.BOOLEAN]: '请输入 true 或 false',
  [DataType.OBJECT]: '请输入 JSON 对象，如 {"key": "value"}',
  [DataType.ARRAY]: '请输入 JSON 数组，如 [1, 2, 3]',
  [DataType.NULL]: '请输入 null',
  [DataType.UNDEFINED]: '请输入 undefined',
  [DataType.ANY]: '请输入值',
}

const getPlaceholder = (type: DataType): string => {
  return PLACEHOLDER_MAP[type] || '请输入值'
}

const getTypeIcon = (type: DataType) => {
  const iconMap: Record<DataType, any> = {
    [DataType.STRING]: Type,
    [DataType.NUMBER]: Hash,
    [DataType.BOOLEAN]: ToggleLeft,
    [DataType.OBJECT]: Braces,
    [DataType.ARRAY]: Braces,
    [DataType.NULL]: CircleAlert,
    [DataType.UNDEFINED]: CircleAlert,
    [DataType.ANY]: Variable,
  }
  return iconMap[type] || Variable
}

const toggleExpand = (variableId: string) => {
  if (expandedVariables.value.has(variableId)) {
    expandedVariables.value.delete(variableId)
  } else {
    expandedVariables.value.add(variableId)
  }
}

const hasChildren = (variable: InputVariable): boolean => {
  return !!(
    variable.children &&
    variable.children.length > 0 &&
    variable.type !== DataType.OBJECT &&
    variable.type !== DataType.ARRAY
  )
}

const requiredCount = computed(() => {
  let count = 0
  for (const variable of localVariables.value) {
    if (variable.required) count++
    if (variable.children) {
      for (const child of variable.children) {
        if (child.required) count++
      }
    }
  }
  return count
})

const filledCount = computed(() => {
  let count = 0
  for (const variable of localVariables.value) {
    if (
      variable.required &&
      isVariableValid(variable) &&
      variable.value !== '' &&
      variable.value !== undefined &&
      variable.value !== null
    ) {
      count++
    }
    if (variable.children) {
      for (const child of variable.children) {
        if (
          child.required &&
          isVariableValid(child) &&
          child.value !== '' &&
          child.value !== undefined &&
          child.value !== null
        ) {
          count++
        }
      }
    }
  }
  return count
})
</script>

<template>
  <Sheet :open="open" :modal="false" @update:open="handleOpenChange">
    <SheetContent
      side="right"
      class="w-full sm:max-w-lg md:max-w-xl p-0 flex flex-col overflow-hidden"
    >
      <SheetHeader
        class="p-4 border-b border-gray-200 bg-white flex-shrink-0 shadow-sm"
      >
        <div class="flex items-center justify-between w-full">
          <div class="flex items-center gap-3">
            <div
              class="w-8 h-8 rounded-lg flex items-center justify-center shadow-sm"
            >
              <Variable class="h-4 w-4" />
            </div>
            <div class="flex flex-col">
              <SheetTitle class="text-base font-semibold text-gray-800"
                >输入变量配置</SheetTitle
              >
              <p class="text-xs text-gray-500 mt-0.5">
                共 {{ localVariables.length }} 个变量
                <span v-if="requiredCount > 0" class="ml-1">
                  · 必填 {{ filledCount }}/{{ requiredCount }}
                </span>
              </p>
            </div>
          </div>
          <SheetClose as-child>
            <Button
              variant="ghost"
              size="icon"
              class="p-2 rounded-lg hover:bg-gray-100 transition-all duration-200 group"
              aria-label="关闭"
            >
              <X
                class="h-4 w-4 text-gray-400 group-hover:text-gray-600 transition-colors"
              />
            </Button>
          </SheetClose>
        </div>
      </SheetHeader>

      <div class="flex-1 overflow-y-auto bg-gray-50">
        <div
          v-if="localVariables.length === 0"
          class="flex flex-col items-center justify-center py-16 px-4"
        >
          <div
            class="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4"
          >
            <FileText class="h-8 w-8 text-gray-400" />
          </div>
          <p class="text-gray-500 text-sm">暂无需要配置的输入变量</p>
        </div>

        <div v-else class="p-4 space-y-3">
          <div
            v-for="variable in localVariables"
            :key="variable.id"
            class="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-200 hover:shadow-md hover:border-gray-200"
          >
            <div class="p-4">
              <div class="flex items-start justify-between gap-3 mb-3">
                <div class="flex items-center gap-2 flex-1 min-w-0">
                  <component
                    :is="getTypeIcon(variable.type)"
                    class="h-4 w-4 text-gray-400 flex-shrink-0"
                  />
                  <Label class="text-sm font-medium text-gray-800 truncate">
                    {{ variable.name }}
                  </Label>
                  <span
                    v-if="variable.required"
                    class="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-red-500"
                    title="必填"
                  ></span>
                </div>
                <span
                  :class="[
                    'text-xs px-2 py-1 rounded-md font-medium flex-shrink-0',
                    getTypeStyle(variable.type),
                  ]"
                >
                  {{ getTypeLabelCn(variable.type) }}
                </span>
              </div>

              <div v-if="variable.type === DataType.STRING" class="relative">
                <Input
                  :model-value="variable.value"
                  :placeholder="getPlaceholder(variable.type)"
                  class="text-sm transition-all duration-200 focus:ring-2 focus:ring-blue-100"
                  :class="{
                    'border-red-300 focus:border-red-400':
                      variable.required && !variable.value,
                  }"
                  @update:model-value="handleValueChange(variable, $event)"
                />
              </div>

              <div
                v-else-if="variable.type === DataType.NUMBER"
                class="relative"
              >
                <Input
                  type="number"
                  :model-value="variable.value"
                  :placeholder="getPlaceholder(variable.type)"
                  class="text-sm transition-all duration-200 focus:ring-2 focus:ring-blue-100"
                  :class="{
                    'border-red-300 focus:border-red-400':
                      variable.required && !variable.value,
                  }"
                  @update:model-value="handleValueChange(variable, $event)"
                />
              </div>

              <div
                v-else-if="variable.type === DataType.BOOLEAN"
                class="relative"
              >
                <Select
                  :model-value="
                    variable.value === true
                      ? 'true'
                      : variable.value === false
                        ? 'false'
                        : ''
                  "
                  @update:model-value="handleBooleanChange(variable, $event)"
                >
                  <SelectTrigger
                    class="text-sm transition-all duration-200"
                    :class="{
                      'border-red-300':
                        variable.required &&
                        (variable.value === undefined ||
                          variable.value === null ||
                          variable.value === ''),
                    }"
                  >
                    <SelectValue placeholder="请选择布尔值" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">true</SelectItem>
                    <SelectItem value="false">false</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div
                v-else-if="
                  variable.type === DataType.OBJECT ||
                  variable.type === DataType.ARRAY
                "
                class="relative"
              >
                <div
                  class="rounded-lg overflow-hidden border transition-all duration-200"
                  :class="
                    jsonErrors[variable.id]
                      ? 'border-red-300'
                      : 'border-gray-200 focus-within:border-blue-300 focus-within:ring-2 focus-within:ring-blue-100'
                  "
                >
                  <MonacoEditor
                    :model-value="variable.value"
                    :placeholder="getPlaceholder(variable.type)"
                    language="json"
                    min-height="100px"
                    max-height="200px"
                    @update:model-value="handleValueChange(variable, $event)"
                  />
                </div>
                <p
                  v-if="jsonErrors[variable.id]"
                  class="text-xs text-red-500 mt-2 flex items-center gap-1"
                >
                  <CircleAlert class="h-3 w-3" />
                  {{ jsonErrors[variable.id] }}
                </p>
              </div>

              <div v-else class="relative">
                <Input
                  :model-value="variable.value"
                  :placeholder="getPlaceholder(variable.type)"
                  class="text-sm transition-all duration-200 focus:ring-2 focus:ring-blue-100"
                  :class="{
                    'border-red-300 focus:border-red-400':
                      variable.required && !variable.value,
                  }"
                  @update:model-value="handleValueChange(variable, $event)"
                />
              </div>

              <p
                v-if="
                  variable.required &&
                  (variable.value === undefined ||
                    variable.value === null ||
                    variable.value === '')
                "
                class="text-xs text-red-500 mt-2 flex items-center gap-1"
              >
                <CircleAlert class="h-3 w-3" />
                此变量为必填项
              </p>

              <Button
                v-if="hasChildren(variable)"
                variant="ghost"
                size="sm"
                class="mt-3 flex items-center gap-1 text-xs text-gray-500 hover:text-blue-600 transition-colors group"
                @click="toggleExpand(variable.id)"
              >
                <ChevronRight
                  class="h-3.5 w-3.5 transition-transform duration-200"
                  :class="{ 'rotate-90': expandedVariables.has(variable.id) }"
                />
                <span>{{ variable.children?.length || 0 }} 个子属性</span>
              </Button>
            </div>

            <div
              v-if="hasChildren(variable) && expandedVariables.has(variable.id)"
              class="border-t border-gray-100 bg-gray-50/50"
            >
              <div class="p-4 space-y-3">
                <div
                  v-for="child in variable.children"
                  :key="child.id"
                  class="bg-white rounded-lg border border-gray-100 p-3 transition-all duration-200 hover:border-gray-200"
                >
                  <div class="flex items-center justify-between gap-2 mb-2">
                    <div class="flex items-center gap-2 min-w-0">
                      <component
                        :is="getTypeIcon(child.type)"
                        class="h-3.5 w-3.5 text-gray-400 flex-shrink-0"
                      />
                      <Label
                        class="text-xs font-medium text-gray-700 truncate"
                        >{{ child.name }}</Label
                      >
                      <span
                        v-if="child.required"
                        class="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-red-500"
                      ></span>
                    </div>
                    <span
                      :class="[
                        'text-xs px-1.5 py-0.5 rounded font-medium flex-shrink-0',
                        getTypeStyle(child.type),
                      ]"
                    >
                      {{ getTypeLabelCn(child.type) }}
                    </span>
                  </div>

                  <Input
                    v-if="child.type === DataType.STRING"
                    :model-value="child.value"
                    :placeholder="getPlaceholder(child.type)"
                    size="sm"
                    class="text-xs transition-all duration-200"
                    :class="{
                      'border-red-300': child.required && !child.value,
                    }"
                    @update:model-value="handleValueChange(child, $event)"
                  />
                  <Input
                    v-else-if="child.type === DataType.NUMBER"
                    type="number"
                    :model-value="child.value"
                    :placeholder="getPlaceholder(child.type)"
                    size="sm"
                    class="text-xs transition-all duration-200"
                    :class="{
                      'border-red-300': child.required && !child.value,
                    }"
                    @update:model-value="handleValueChange(child, $event)"
                  />
                  <Select
                    v-else-if="child.type === DataType.BOOLEAN"
                    :model-value="
                      child.value === true
                        ? 'true'
                        : child.value === false
                          ? 'false'
                          : ''
                    "
                    @update:model-value="handleBooleanChange(child, $event)"
                  >
                    <SelectTrigger
                      size="sm"
                      class="text-xs transition-all duration-200"
                      :class="{
                        'border-red-300':
                          child.required &&
                          (child.value === undefined ||
                            child.value === null ||
                            child.value === ''),
                      }"
                    >
                      <SelectValue placeholder="请选择布尔值" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">true</SelectItem>
                      <SelectItem value="false">false</SelectItem>
                    </SelectContent>
                  </Select>
                  <Textarea
                    v-else-if="
                      child.type === DataType.OBJECT ||
                      child.type === DataType.ARRAY
                    "
                    :model-value="child.value"
                    :placeholder="getPlaceholder(child.type)"
                    class="min-h-[60px] font-mono text-xs transition-all duration-200"
                    :class="{
                      'border-red-300': child.required && !child.value,
                    }"
                    @update:model-value="handleValueChange(child, $event)"
                  />
                  <Input
                    v-else
                    :model-value="child.value"
                    :placeholder="getPlaceholder(child.type)"
                    size="sm"
                    class="text-xs transition-all duration-200"
                    :class="{
                      'border-red-300': child.required && !child.value,
                    }"
                    @update:model-value="handleValueChange(child, $event)"
                  />

                  <p
                    v-if="
                      child.required &&
                      (child.value === undefined ||
                        child.value === null ||
                        child.value === '')
                    "
                    class="text-xs text-red-500 mt-1.5 flex items-center gap-1"
                  >
                    <CircleAlert class="h-3 w-3" />
                    此属性为必填项
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        class="flex gap-3 p-4 border-t border-gray-200 bg-white flex-shrink-0 shadow-sm"
      >
        <Button
          variant="outline"
          size="sm"
          class="flex-1 h-9 transition-all duration-200 hover:bg-gray-50"
          @click="handleCancel"
        >
          取消
        </Button>
        <Button
          size="sm"
          :disabled="!isValid"
          class="flex-1 h-9 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed bg-green-600 hover:bg-green-700"
          @click="handleConfirm"
        >
          <Play class="h-4 w-4 mr-1.5" />
          执行
        </Button>
      </div>
    </SheetContent>
  </Sheet>
</template>
