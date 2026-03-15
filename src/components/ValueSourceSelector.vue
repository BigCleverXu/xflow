<script setup lang="ts">
import type { CascaderOption } from '@/composables/useUpstreamNodes'
import {
  buildCascaderOptions,
  useUpstreamNodes,
} from '@/composables/useUpstreamNodes'
import { DataType } from '@/types/model/node'
import {
  ChevronDown,
  ChevronRight,
  Edit,
  Link,
  Unlink,
  Link2,
  Eye,
} from 'lucide-vue-next'
import { computed, ref, toRef } from 'vue'
import { cn } from '@/lib/utils'
import Input from './ui/input/Input.vue'
import Select from './ui/select/Select.vue'
import SelectContent from './ui/select/SelectContent.vue'
import SelectItem from './ui/select/SelectItem.vue'
import SelectTrigger from './ui/select/SelectTrigger.vue'
import SelectValue from './ui/select/SelectValue.vue'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import Button from './ui/button/Button.vue'

export interface ValueSource {
  valueType: 'node' | 'fixed'
  sourceNodeId?: string
  sourceFieldPath?: string
  fixedValue?: any
  sourceDataType?: DataType
  upstreamDataType?: DataType
}

interface Props {
  modelValue: ValueSource
  lf: any
  nodeId: string
  placeholder?: string
  disabled?: boolean
  enableTemplate?: boolean
  allowedDataTypes?: DataType[]
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: '选择值来源...',
  disabled: false,
  enableTemplate: false,
  allowedDataTypes: undefined,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: ValueSource): void
}>()

const lfRef = toRef(props, 'lf')
const nodeIdRef = toRef(props, 'nodeId')

const { upstreamNodes } = useUpstreamNodes(lfRef, nodeIdRef)

const openPopover = ref(false)
const openVariablePopover = ref(false)
const activePath = ref<string[]>([])
const variableActivePath = ref<string[]>([])

const cascaderOptions = computed<CascaderOption[]>(() => {
  return buildCascaderOptions(upstreamNodes.value, props.allowedDataTypes)
})

const currentLevelOptions = computed<CascaderOption[]>(() => {
  if (activePath.value.length === 0) {
    return cascaderOptions.value
  }

  let currentOptions = cascaderOptions.value
  for (const pathValue of activePath.value) {
    const found = currentOptions.find((opt) => opt.value === pathValue)
    if (found && found.children) {
      currentOptions = found.children
    } else {
      return []
    }
  }

  return currentOptions
})

const variableCurrentLevelOptions = computed<CascaderOption[]>(() => {
  if (variableActivePath.value.length === 0) {
    return cascaderOptions.value
  }

  let currentOptions = cascaderOptions.value
  for (const pathValue of variableActivePath.value) {
    const found = currentOptions.find((opt) => opt.value === pathValue)
    if (found && found.children) {
      currentOptions = found.children
    } else {
      return []
    }
  }

  return currentOptions
})

const displayText = computed((): string => {
  if (props.modelValue.valueType === 'fixed') {
    if (props.modelValue.sourceDataType === DataType.BOOLEAN) {
      return props.modelValue.fixedValue !== undefined
        ? String(props.modelValue.fixedValue)
        : props.placeholder
    }
    return props.modelValue.fixedValue !== undefined
      ? String(props.modelValue.fixedValue)
      : props.placeholder
  }
  if (props.modelValue.sourceNodeId) {
    const node = upstreamNodes.value.find(
      (n) => n.id === props.modelValue.sourceNodeId,
    )
    if (node) {
      if (props.modelValue.sourceFieldPath) {
        return `${node.label}.${props.modelValue.sourceFieldPath}`
      }
      return node.label
    }
  }
  return props.placeholder
})

const hasValue = computed((): boolean => {
  if (props.modelValue.valueType === 'fixed') {
    return (
      props.modelValue.fixedValue !== undefined &&
      props.modelValue.fixedValue !== ''
    )
  }
  return !!props.modelValue.sourceNodeId
})

const isBooleanType = computed((): boolean => {
  return props.modelValue.sourceDataType === DataType.BOOLEAN
})

const isNumberType = computed((): boolean => {
  return props.modelValue.sourceDataType === DataType.NUMBER
})

const shouldShowBooleanSelect = computed((): boolean => {
  return props.modelValue.valueType === 'fixed' && isBooleanType.value
})

const shouldShowNumberInput = computed((): boolean => {
  return props.modelValue.valueType === 'fixed' && isNumberType.value
})

const hasVariableRef = computed((): boolean => {
  const regex = /\{\{([^}]+)\}\}/g
  return regex.test(props.modelValue.fixedValue || '')
})

const previewText = computed((): string => {
  const value = props.modelValue.fixedValue || ''
  const regex = /\{\{([^}]+)\}\}/g
  return value.replace(regex, (match: string, ref: string) => {
    const [nodeId, ...propertyParts] = ref.trim().split('.')
    const propertyPath = propertyParts.join('.')
    const node = upstreamNodes.value.find((n) => n.id === nodeId)
    if (node) {
      return `{{${node.label}.${propertyPath}}}`
    }
    return match
  })
})

const toggleValueType = () => {
  const newType = props.modelValue.valueType === 'node' ? 'fixed' : 'node'
  const defaultFixedValue =
    newType === 'fixed' && isBooleanType.value ? true : ''
  emit('update:modelValue', {
    valueType: newType,
    sourceNodeId: newType === 'fixed' ? undefined : undefined,
    sourceFieldPath: undefined,
    fixedValue: newType === 'node' ? undefined : defaultFixedValue,
    sourceDataType: props.modelValue.sourceDataType,
  })
}

const updateFixedValue = (value: string) => {
  emit('update:modelValue', {
    ...props.modelValue,
    fixedValue: value,
  })
  checkForTriggerChar(value)
}

const checkForTriggerChar = (value: string) => {
  if (value.endsWith('{') || value.endsWith('{{')) {
    openVariablePopover.value = true
    variableActivePath.value = []
  }
}

const updateBooleanValue = (value: unknown) => {
  const strValue = String(value ?? '')
  if (strValue === '') {
    emit('update:modelValue', {
      ...props.modelValue,
      fixedValue: undefined,
    })
    return
  }
  const boolValue = strValue === 'true'
  emit('update:modelValue', {
    ...props.modelValue,
    fixedValue: boolValue,
  })
}

const updateNumberValue = (value: string) => {
  const numValue = value === '' ? undefined : Number(value)
  emit('update:modelValue', {
    ...props.modelValue,
    fixedValue: numValue,
  })
}

const clearValueSource = () => {
  emit('update:modelValue', {
    valueType: 'node',
    sourceNodeId: undefined,
    sourceFieldPath: undefined,
    fixedValue: undefined,
    sourceDataType: props.modelValue.sourceDataType,
  })
}

const goBack = () => {
  activePath.value = activePath.value.slice(0, -1)
}

const handleOptionClick = (option: CascaderOption) => {
  activePath.value = [...activePath.value, option.value]
}

const selectOption = (option: CascaderOption) => {
  const nodeId = activePath.value[0] || option.value
  const pathParts = activePath.value.slice(1)
  if (option.value) {
    pathParts.push(option.value)
  }
  const fieldPath = pathParts.length > 0 ? pathParts.join('.') : undefined

  emit('update:modelValue', {
    valueType: 'node',
    sourceNodeId: nodeId,
    sourceFieldPath: fieldPath,
    fixedValue: undefined,
    sourceDataType: props.modelValue.sourceDataType,
    upstreamDataType: option.dataType,
  })

  openPopover.value = false
  activePath.value = []
}

const handlePopoverOpen = (isOpen: boolean) => {
  openPopover.value = isOpen
  if (!isOpen) {
    activePath.value = []
  }
}

const handleVariablePopoverOpen = (isOpen: boolean) => {
  openVariablePopover.value = isOpen
  if (!isOpen) {
    variableActivePath.value = []
  }
}

const goBackVariable = () => {
  variableActivePath.value = variableActivePath.value.slice(0, -1)
}

const handleVariableOptionClick = (option: CascaderOption) => {
  if (option.children && option.children.length > 0) {
    variableActivePath.value = [...variableActivePath.value, option.value]
  } else {
    insertVariable(option)
  }
}

const insertVariable = (option: CascaderOption) => {
  const nodeId = variableActivePath.value[0] || option.value
  const fieldPath =
    variableActivePath.value.length > 1
      ? variableActivePath.value[1]
      : option.value

  const variableRef = `{{${nodeId}.${fieldPath}}}`

  let currentValue = props.modelValue.fixedValue || ''
  if (currentValue.endsWith('{{')) {
    currentValue = currentValue.slice(0, -2)
  } else if (currentValue.endsWith('{')) {
    currentValue = currentValue.slice(0, -1)
  }

  emit('update:modelValue', {
    ...props.modelValue,
    fixedValue: currentValue + variableRef,
  })

  openVariablePopover.value = false
  variableActivePath.value = []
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
  }
  return classes[dataType] || 'bg-gray-100 text-gray-700'
}
</script>

<template>
  <div class="grid grid-cols-[auto_1fr] items-center gap-1">
    <Button
      type="button"
      variant="ghost"
      size="sm"
      :disabled="disabled"
      :class="
        cn(
          'h-8 w-8 shrink-0 border',
          modelValue.valueType === 'fixed'
            ? 'bg-blue-50 border-blue-300 text-blue-600'
            : 'bg-transparent border-input text-muted-foreground',
          disabled && 'opacity-50 cursor-not-allowed',
        )
      "
      :title="
        modelValue.valueType === 'node' ? '切换到固定值' : '切换到节点属性'
      "
      @click="toggleValueType"
    >
      <Edit v-if="modelValue.valueType === 'fixed'" class="w-3.5 h-3.5" />
      <Link v-else class="w-3.5 h-3.5" />
    </Button>

    <Select
      v-if="shouldShowBooleanSelect"
      :model-value="
        modelValue.fixedValue !== undefined ? String(modelValue.fixedValue) : ''
      "
      :disabled="disabled"
      @update:model-value="updateBooleanValue"
    >
      <SelectTrigger class="h-8 text-sm flex-1">
        <SelectValue placeholder="请选择布尔值" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="true">true</SelectItem>
        <SelectItem value="false">false</SelectItem>
      </SelectContent>
    </Select>

    <Input
      v-else-if="shouldShowNumberInput"
      type="number"
      :model-value="
        modelValue.fixedValue !== undefined ? String(modelValue.fixedValue) : ''
      "
      placeholder="输入数值"
      :disabled="disabled"
      class="h-8 text-sm flex-1"
      @input="
        (e: Event) => updateNumberValue((e.target as HTMLInputElement).value)
      "
    />

    <div
      v-else-if="modelValue.valueType === 'fixed'"
      class="flex items-center gap-1 flex-1"
    >
      <Input
        :model-value="
          modelValue.fixedValue !== undefined
            ? String(modelValue.fixedValue)
            : ''
        "
        :placeholder="placeholder || '输入固定值'"
        :disabled="disabled"
        class="h-8 text-sm flex-1"
        @input="
          (e: Event) => updateFixedValue((e.target as HTMLInputElement).value)
        "
      />
      <Popover v-if="hasVariableRef && enableTemplate">
        <PopoverTrigger as-child>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            class="h-8 w-8 shrink-0"
            title="预览变量引用"
          >
            <Eye class="w-3.5 h-3.5" />
          </Button>
        </PopoverTrigger>
        <PopoverContent class="w-72 p-2" align="start">
          <div class="text-sm text-muted-foreground mb-1">变量引用预览</div>
          <div class="text-sm font-mono bg-muted p-2 rounded break-all">
            {{ previewText }}
          </div>
        </PopoverContent>
      </Popover>
      <Popover
        v-if="enableTemplate"
        :open="openVariablePopover"
        @update:open="handleVariablePopoverOpen"
      >
        <PopoverTrigger as-child>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            class="h-8 w-8 shrink-0"
            title="插入变量"
          >
            <Link2 class="w-3.5 h-3.5" />
          </Button>
        </PopoverTrigger>
        <PopoverContent class="w-72 p-0" align="start">
          <div class="p-2">
            <div
              v-if="variableActivePath.length > 0"
              class="flex items-center gap-1 px-2 py-1.5 text-sm text-muted-foreground border-b mb-2 cursor-pointer hover:bg-accent rounded"
              @click="goBackVariable"
            >
              <ChevronRight class="w-4 h-4 rotate-180" />
              <span>返回上一级</span>
            </div>

            <div class="max-h-48 overflow-y-auto">
              <div
                v-for="option in variableCurrentLevelOptions"
                :key="option.value"
                :class="
                  cn(
                    'flex items-center justify-between px-2 py-1.5 text-sm rounded cursor-pointer',
                    'hover:bg-accent hover:text-accent-foreground',
                  )
                "
                @click="handleVariableOptionClick(option)"
              >
                <div class="flex items-center gap-2 flex-1 min-w-0">
                  <span class="truncate">{{ option.label }}</span>
                  <span
                    v-if="option.dataType"
                    :class="
                      cn(
                        'px-1.5 py-0.5 text-xs rounded shrink-0',
                        getTypeLabelClass(option.dataType),
                      )
                    "
                  >
                    {{ getTypeLabel(option.dataType) }}
                  </span>
                </div>
                <ChevronRight
                  v-if="option.children && option.children.length > 0"
                  class="w-4 h-4 opacity-50 shrink-0"
                />
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>

    <Popover v-else :open="openPopover" @update:open="handlePopoverOpen">
      <PopoverTrigger as-child>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          :disabled="disabled"
          :class="
            cn(
              'h-8 w-full justify-between whitespace-nowrap px-3 py-1.5 text-xs shadow-sm border',
              hasValue
                ? 'border-blue-300 bg-blue-50/50 text-blue-700'
                : 'border-input bg-transparent text-muted-foreground',
              disabled && 'opacity-50 cursor-not-allowed',
            )
          "
        >
          <span class="truncate flex items-center gap-1">
            <Link v-if="hasValue" class="w-3 h-3" />
            <span>{{ displayText }}</span>
          </span>
          <div class="flex items-center gap-1 shrink-0">
            <Button
              v-if="hasValue"
              type="button"
              variant="ghost"
              size="icon-sm"
              class="hover:bg-blue-100 rounded p-0.5"
              title="取消链接"
              @click.stop="clearValueSource"
            >
              <Unlink class="w-3 h-3" />
            </Button>
            <ChevronDown class="w-3 h-3 opacity-50" />
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent class="w-72 p-0" align="start">
        <div class="p-2">
          <div
            v-if="activePath.length > 0"
            class="flex items-center gap-1 px-2 py-1.5 text-sm text-muted-foreground border-b mb-2 cursor-pointer hover:bg-accent rounded"
            @click="goBack"
          >
            <ChevronRight class="w-4 h-4 rotate-180" />
            <span>返回上一级</span>
          </div>

          <div class="max-h-48 overflow-y-auto">
            <div
              v-for="option in currentLevelOptions"
              :key="option.value"
              :class="
                cn(
                  'flex items-center justify-between px-2 py-1.5 text-sm rounded cursor-pointer',
                  'hover:bg-accent hover:text-accent-foreground',
                )
              "
            >
              <div
                class="flex items-center gap-2 flex-1 min-w-0"
                @click="selectOption(option)"
              >
                <span class="truncate">{{ option.label }}</span>
                <span
                  v-if="option.dataType"
                  :class="
                    cn(
                      'px-1.5 py-0.5 text-xs rounded shrink-0',
                      getTypeLabelClass(option.dataType),
                    )
                  "
                >
                  {{ getTypeLabel(option.dataType) }}
                </span>
              </div>
              <Button
                v-if="option.children && option.children.length > 0"
                type="button"
                variant="ghost"
                size="icon-sm"
                class="p-0.5 hover:bg-accent rounded shrink-0"
                title="展开子属性"
                @click.stop="handleOptionClick(option)"
              >
                <ChevronRight class="w-4 h-4 opacity-50" />
              </Button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  </div>
</template>
