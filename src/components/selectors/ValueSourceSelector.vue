<script setup lang="ts">
import type { DataType } from '@/types/model/node'
import type { UpstreamNode } from '@/composables/useUpstreamNodes'
import { useUpstreamNodes } from '@/composables/useUpstreamNodes'
import { DataType as DataTypeEnum } from '@/types/model/node'
import { ChevronDown, Edit, Link, Unlink, Link2 } from 'lucide-vue-next'
import { computed, ref, toRef } from 'vue'
import { cn } from '@/lib/utils'
import {
  NumberField,
  NumberFieldContent,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
} from '@/components/ui/number-field'
import Select from '@/components/ui/select/Select.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import Button from '@/components/ui/button/Button.vue'
import UpstreamNodeSelector from './UpstreamNodeSelector.vue'
import NodeRefEditor from '@/components/selectors/NodeRefEditor.vue'
import type { ValueSource } from '@/types/model/node'
import Input from '@/components/ui/input/Input.vue'

type ValueSourceMode = 'simple' | 'node' | 'rich'

interface Props {
  modelValue: ValueSource
  lf: any
  nodeId: string
  placeholder?: string
  disabled?: boolean
  mode?: ValueSourceMode
  allowedDataTypes?: DataType[]
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: '选择值来源...',
  disabled: false,
  mode: 'node',
  allowedDataTypes: undefined,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: ValueSource): void
}>()

const lfRef = toRef(props, 'lf')
const nodeIdRef = toRef(props, 'nodeId')

const { upstreamNodes } = useUpstreamNodes(lfRef, nodeIdRef)

const openPopover = ref(false)

const isFixedValue = computed(() => props.modelValue.valueType === 'fixed')

const isBooleanType = computed(
  () => props.modelValue.sourceDataType === DataTypeEnum.BOOLEAN,
)

const isNumberType = computed(
  () => props.modelValue.sourceDataType === DataTypeEnum.NUMBER,
)

const showBooleanSelect = computed(
  () => isFixedValue.value && isBooleanType.value,
)

const showNumberInput = computed(() => isFixedValue.value && isNumberType.value)

const showTextInput = computed(
  () => isFixedValue.value && !isBooleanType.value && !isNumberType.value,
)

const showNodeSelector = computed(() => !isFixedValue.value)

const showRichEditor = computed(
  () => isFixedValue.value && props.mode === 'rich',
)

const hasValue = computed((): boolean => {
  if (isFixedValue.value) {
    return (
      props.modelValue.fixedValue !== undefined &&
      props.modelValue.fixedValue !== ''
    )
  }
  return !!props.modelValue.sourceNodeId
})

const displayText = computed((): string => {
  if (isFixedValue.value) {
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

const updateNumberValue = (value: number | undefined) => {
  const numValue = value === undefined ? undefined : value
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
      v-if="showBooleanSelect"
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

    <NumberField
      v-else-if="showNumberInput"
      :model-value="
        modelValue.fixedValue !== undefined
          ? Number(modelValue.fixedValue)
          : undefined
      "
      :format-options="{
        maximumSignificantDigits: 8,
        maximumFractionDigits: 8,
      }"
      :step="0.00000001"
      :disabled="disabled"
      class="h-8 text-sm flex-1"
      @update:model-value="updateNumberValue"
    >
      <NumberFieldContent>
        <NumberFieldDecrement />
        <NumberFieldInput />
        <NumberFieldIncrement />
      </NumberFieldContent>
    </NumberField>

    <NodeRefEditor
      v-else-if="showRichEditor"
      :model-value="modelValue.fixedValue || ''"
      :upstream-nodes="upstreamNodes as UpstreamNode[]"
      :placeholder="placeholder || '输入固定值或选择节点属性...'"
      :disabled="disabled"
      :allowed-data-types="allowedDataTypes"
      @update:model-value="updateFixedValue"
    >
      <template #trigger>
        <Button
          variant="ghost"
          size="sm"
          :disabled="upstreamNodes.length === 0"
          :title="upstreamNodes.length > 0 ? '选择节点属性' : '无上游节点'"
        >
          <Link2
            class="w-4 h-4"
            :class="
              upstreamNodes.length > 0
                ? 'text-muted-foreground'
                : 'text-muted-foreground/50'
            "
          />
        </Button>
      </template>
    </NodeRefEditor>

    <Input
      v-else-if="showTextInput"
      :model-value="
        modelValue.fixedValue !== undefined ? String(modelValue.fixedValue) : ''
      "
      :placeholder="placeholder || '输入固定值'"
      :disabled="disabled"
      class="h-8 text-sm flex-1"
      @input="
        (e: Event) => updateFixedValue((e.target as HTMLInputElement).value)
      "
    />

    <UpstreamNodeSelector
      v-else-if="showNodeSelector"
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
