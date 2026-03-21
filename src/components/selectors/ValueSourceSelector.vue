<script setup lang="ts">
import type { DataType } from '@/types/model/node'
import type { UpstreamNode } from '@/composables/useUpstreamNodes'
import { useUpstreamNodes } from '@/composables/useUpstreamNodes'
import { DataType as DataTypeEnum } from '@/types/model/node'
import { ChevronDown, Edit, Link, Unlink, Link2, Eye } from 'lucide-vue-next'
import { computed, ref, toRef } from 'vue'
import { cn } from '@/lib/utils'
import Input from '@/components/ui/input/Input.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import Button from '@/components/ui/button/Button.vue'
import UpstreamNodeSelector from './UpstreamNodeSelector.vue'
import type { ValueSource } from '@/types/model/node'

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

const displayText = computed((): string => {
  if (props.modelValue.valueType === 'fixed') {
    if (props.modelValue.sourceDataType === DataTypeEnum.BOOLEAN) {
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
  return props.modelValue.sourceDataType === DataTypeEnum.BOOLEAN
})

const isNumberType = computed((): boolean => {
  return props.modelValue.sourceDataType === DataTypeEnum.NUMBER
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

const handleNodeSelect = (selection: {
  nodeId: string
  fieldPath?: string
  dataType?: DataType
}) => {
  emit('update:modelValue', {
    valueType: 'node',
    sourceNodeId: selection.nodeId,
    sourceFieldPath: selection.fieldPath,
    fixedValue: undefined,
    sourceDataType: props.modelValue.sourceDataType,
    upstreamDataType: selection.dataType,
  })
  openPopover.value = false
}

const handleVariableSelect = (selection: {
  nodeId: string
  fieldPath?: string
}) => {
  const variableRef = `{{${selection.nodeId}.${selection.fieldPath || ''}}}`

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
      <UpstreamNodeSelector
        v-if="enableTemplate"
        :open="openVariablePopover"
        :upstream-nodes="upstreamNodes as UpstreamNode[]"
        :allowed-data-types="allowedDataTypes"
        @update:open="openVariablePopover = $event"
        @select="handleVariableSelect"
      >
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          class="h-8 w-8 shrink-0"
          title="插入变量"
        >
          <Link2 class="w-3.5 h-3.5" />
        </Button>
      </UpstreamNodeSelector>
    </div>

    <UpstreamNodeSelector
      v-else
      :open="openPopover"
      :upstream-nodes="upstreamNodes as UpstreamNode[]"
      :allowed-data-types="allowedDataTypes"
      @update:open="openPopover = $event"
      @select="handleNodeSelect"
    >
      <Button
        type="button"
        variant="ghost"
        size="sm"
        :disabled="disabled"
        :class="
          cn(
            'h-8 w-full justify-between whitespace-nowrap px-3 py-1.5 text-xs shadow-sm border',
            'max-w-full overflow-hidden',
            hasValue
              ? 'border-blue-300 bg-blue-50/50 text-blue-700'
              : 'border-input bg-transparent text-muted-foreground',
            disabled && 'opacity-50 cursor-not-allowed',
          )
        "
      >
        <span class="truncate flex items-center gap-1 min-w-0">
          <Link v-if="hasValue" class="w-3 h-3 shrink-0" />
          <span class="truncate">{{ displayText }}</span>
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
    </UpstreamNodeSelector>
  </div>
</template>
