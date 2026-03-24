<script
  setup
  lang="ts"
  generic="
    T extends {
      id: string
      name: string
      type: DataType
      required?: boolean
      isFixedValue?: boolean
      fixedValue?: any
      sourceNodeId?: string
      sourceFieldPath?: string
      children?: T[]
    }
  "
>
import type { DataType } from '@/types/model/node'
import { DataType as DataTypeEnum } from '@/types/model/node'
import {
  ChevronDown,
  ChevronRight,
  Plus,
  X,
  Link,
  Unlink,
  Edit,
} from 'lucide-vue-next'
import { computed, inject, provide, ref, watch } from 'vue'
import type { InjectionKey } from 'vue'
import type { LogicFlow } from '@logicflow/core'
import type { UpstreamNode } from '@/composables/useUpstreamNodes'
import Input from '@/components/ui/input/Input.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from '@/components/ui/collapsible'
import { Button } from '@/components/ui/button'
import { TYPE_SELECT_OPTIONS } from '@/utils/dataTypeHelpers'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { useUpstreamNodes } from '@/composables/useUpstreamNodes'
import UpstreamNodeSelector from '@/components/selectors/UpstreamNodeSelector.vue'
import { shouldConvertType } from '@/utils/typeConversion'

interface VariableItemConfig {
  lf: LogicFlow | undefined
  nodeId: string | undefined
  upstreamNodes: UpstreamNode[]
  duplicateIds: Set<string>
  emptyIds: Set<string>
  showRequired: boolean
  namePlaceholder: string
  nameMaxLength: number
  disabled: boolean
  createChild: (() => any) | undefined
}

const VARIABLE_ITEM_CONFIG_KEY = Symbol(
  'variableItemConfig',
) as InjectionKey<VariableItemConfig>

interface Props {
  item: T
  depth?: number
  duplicateIds?: Set<string>
  emptyIds?: Set<string>
  showRequired?: boolean
  namePlaceholder?: string
  nameMaxLength?: number
  disabled?: boolean
  createChild?: () => T
  lf?: any
  nodeId?: string
  upstreamNodes?: UpstreamNode[]
  variable?: T
  duplicateVariableIds?: Set<string>
  emptyVariableIds?: Set<string>
}

const props = withDefaults(defineProps<Props>(), {
  item: undefined as any,
  variable: undefined as any,
  depth: 0,
  duplicateIds: () => new Set<string>(),
  emptyIds: () => new Set<string>(),
  duplicateVariableIds: undefined as any,
  emptyVariableIds: undefined as any,
  showRequired: false,
  namePlaceholder: '名称',
  nameMaxLength: 20,
  disabled: false,
  createChild: undefined,
  lf: undefined,
  nodeId: undefined,
  upstreamNodes: undefined,
})

const effectiveItem = computed(() => props.item ?? props.variable)

const emit = defineEmits<{
  (e: 'update', item: T): void
  (e: 'delete'): void
  (e: 'addChild'): void
}>()

const injectedConfig = inject(VARIABLE_ITEM_CONFIG_KEY)

const effectiveConfig = computed(() => ({
  lf: injectedConfig?.lf ?? props.lf,
  nodeId: injectedConfig?.nodeId ?? props.nodeId,
  upstreamNodes: injectedConfig?.upstreamNodes ?? props.upstreamNodes ?? [],
  duplicateIds:
    injectedConfig?.duplicateIds ??
    props.duplicateVariableIds ??
    props.duplicateIds,
  emptyIds:
    injectedConfig?.emptyIds ?? props.emptyVariableIds ?? props.emptyIds,
  showRequired: injectedConfig?.showRequired ?? props.showRequired,
  namePlaceholder: injectedConfig?.namePlaceholder ?? props.namePlaceholder,
  nameMaxLength: injectedConfig?.nameMaxLength ?? props.nameMaxLength,
  disabled: injectedConfig?.disabled ?? props.disabled,
  createChild: injectedConfig?.createChild ?? props.createChild,
}))

provide(VARIABLE_ITEM_CONFIG_KEY, effectiveConfig.value)

const lfRef = computed(() => effectiveConfig.value.lf)
const nodeIdRef = computed(() => effectiveConfig.value.nodeId)

const { upstreamNodes: computedUpstreamNodes } = useUpstreamNodes(
  lfRef,
  nodeIdRef,
)

const upstreamNodesList = computed(() => {
  if (effectiveConfig.value.upstreamNodes.length > 0) {
    return effectiveConfig.value.upstreamNodes
  }
  return computedUpstreamNodes.value
})

const isObjectType = computed(
  () => effectiveItem.value.type === DataTypeEnum.OBJECT,
)
const hasChildren = computed(
  () => effectiveItem.value.children && effectiveItem.value.children.length > 0,
)
const shouldHideValueSourceControls = computed(() => {
  return isObjectType.value && hasChildren.value
})

const isOpen = ref(true)
const isDuplicate = computed(() =>
  effectiveConfig.value.duplicateIds.has(effectiveItem.value.id),
)
const isEmpty = computed(() =>
  effectiveConfig.value.emptyIds.has(effectiveItem.value.id),
)
const isSelectorOpen = ref(false)

const getNameError = computed(() => {
  if (isEmpty.value) return `${effectiveConfig.value.namePlaceholder}不能为空`
  if (isDuplicate.value) return '名称已存在'
  return ''
})

const hasError = computed(() => !!getNameError.value)

watch(hasChildren, (newVal) => {
  if (
    (newVal && (effectiveItem.value as any).sourceNodeId) ||
    (effectiveItem.value as any).sourceFieldPath
  ) {
    clearValueSource()
  }
})

const hasValueSource = computed(() => {
  return (
    (effectiveItem.value as any).isFixedValue ||
    (effectiveItem.value as any).sourceNodeId
  )
})

const valueSourceDisplay = computed<string>(() => {
  if ((effectiveItem.value as any).sourceNodeId) {
    const node = upstreamNodesList.value.find(
      (n) => n.id === (effectiveItem.value as any).sourceNodeId,
    )
    if (node) {
      if ((effectiveItem.value as any).sourceFieldPath) {
        return `${node.label}.${(effectiveItem.value as any).sourceFieldPath}`
      }
      return node.label
    }
  }
  if ((effectiveItem.value as any).isFixedValue) {
    return '固定值'
  }
  return '选择来源'
})

const updateName = (event: Event) => {
  const target = event.target as HTMLInputElement
  emit('update', {
    ...effectiveItem.value,
    name: target.value,
  } as T)
}

const updateType = (value: unknown) => {
  if (typeof value !== 'string') return
  const newType = value as DataType
  const updatedItem: T = {
    ...effectiveItem.value,
    type: newType,
  } as T
  if (newType === DataTypeEnum.OBJECT && !effectiveItem.value.children) {
    ;(updatedItem as any).children = []
  }
  if (newType !== DataTypeEnum.OBJECT) {
    delete (updatedItem as any).children
  }
  emit('update', updatedItem)
}

const toggleRequired = () => {
  emit('update', {
    ...effectiveItem.value,
    required: !effectiveItem.value.required,
  } as T)
}

const updateChild = (index: number, child: T) => {
  const newChildren = [...(effectiveItem.value.children || [])]
  newChildren[index] = child
  emit('update', {
    ...effectiveItem.value,
    children: newChildren,
  } as T)
}

const deleteChild = (index: number) => {
  const newChildren = [...(effectiveItem.value.children || [])]
  newChildren.splice(index, 1)
  emit('update', {
    ...effectiveItem.value,
    children: newChildren,
  } as T)
}

const addChildToSelf = () => {
  if (effectiveConfig.value.createChild) {
    const newChild = effectiveConfig.value.createChild()
    const newChildren = [...(effectiveItem.value.children || []), newChild]
    emit('update', {
      ...effectiveItem.value,
      children: newChildren,
    } as T)
  } else {
    emit('addChild')
  }
}

const addChild = () => {
  if (props.depth === 0) {
    emit('addChild')
  } else {
    addChildToSelf()
  }
}

const indentStyle = computed(() => ({
  paddingLeft: `${props.depth * 20}px`,
}))

const toggleValueType = () => {
  const newType = (effectiveItem.value as any).isFixedValue ? false : true
  if (newType) {
    emit('update', {
      ...effectiveItem.value,
      isFixedValue: true,
      fixedValue: (effectiveItem.value as any).fixedValue || '',
      sourceNodeId: undefined,
      sourceFieldPath: undefined,
    } as T)
  } else {
    emit('update', {
      ...effectiveItem.value,
      isFixedValue: false,
      fixedValue: undefined,
      sourceNodeId: undefined,
      sourceFieldPath: undefined,
    } as T)
  }
}

const updateFixedValue = (event: Event) => {
  const target = event.target as HTMLInputElement
  emit('update', {
    ...effectiveItem.value,
    fixedValue: target.value,
  } as T)
}

const handleSelect = (selection: {
  nodeId: string
  fieldPath?: string
  dataType?: DataType
}) => {
  const sourceDataType = selection.dataType || DataTypeEnum.ANY
  const currentType = effectiveItem.value.type
  const newType = shouldConvertType(currentType, sourceDataType)
    ? sourceDataType
    : currentType

  const updatedVariable: T = {
    ...effectiveItem.value,
    sourceNodeId: selection.nodeId,
    sourceFieldPath: selection.fieldPath,
    isFixedValue: false,
    fixedValue: undefined,
    type: newType,
  } as T

  if (
    newType === DataTypeEnum.OBJECT &&
    !(effectiveItem.value as any).children
  ) {
    ;(updatedVariable as any).children = []
  }
  if (newType !== DataTypeEnum.OBJECT) {
    delete (updatedVariable as any).children
  }

  emit('update', updatedVariable)
}

const clearValueSource = () => {
  emit('update', {
    ...effectiveItem.value,
    sourceNodeId: undefined,
    sourceFieldPath: undefined,
    isFixedValue: false,
    fixedValue: undefined,
  } as T)
}

defineExpose({
  handleSelect,
})
</script>

<template>
  <Collapsible v-model:open="isOpen" class="variable-item">
    <div
      :style="indentStyle"
      class="flex items-start gap-1.5 py-1.5 border-b border-gray-100 hover:bg-gray-50/50 transition-colors group"
    >
      <div v-if="depth > 0" class="flex items-center">
        <div class="w-4 h-4 flex items-center justify-center text-gray-300">
          <span class="text-xs">└</span>
        </div>
      </div>

      <CollapsibleTrigger
        v-if="isObjectType"
        class="p-0.5 rounded hover:bg-gray-200 transition-colors shrink-0"
      >
        <ChevronDown
          v-if="isOpen && hasChildren"
          class="w-3.5 h-3.5 text-gray-500"
        />
        <ChevronRight v-else class="w-3.5 h-3.5 text-gray-500" />
      </CollapsibleTrigger>
      <div v-else class="w-4"></div>

      <div class="flex flex-col gap-0.5 shrink-0">
        <div class="flex items-center gap-1">
          <Input
            :model-value="effectiveItem.name"
            :placeholder="effectiveConfig.namePlaceholder"
            :maxlength="effectiveConfig.nameMaxLength"
            :disabled="effectiveConfig.disabled"
            :class="[
              'h-7 text-xs w-28',
              hasError && 'ring-1 ring-red-300 border-red-300',
            ]"
            @input="updateName"
          />
          <span class="text-xs text-gray-400 w-8"
            >{{ effectiveItem.name?.length || 0 }}/{{
              effectiveConfig.nameMaxLength
            }}</span
          >
        </div>
        <p v-if="getNameError" class="text-xs font-medium text-red-500">
          {{ getNameError }}
        </p>
      </div>

      <Select
        :model-value="effectiveItem.type"
        @update:model-value="updateType"
      >
        <SelectTrigger class="w-24 h-7 text-xs shrink-0">
          <SelectValue placeholder="类型" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            v-for="option in TYPE_SELECT_OPTIONS"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </SelectItem>
        </SelectContent>
      </Select>

      <Button
        v-if="effectiveConfig.showRequired"
        type="button"
        variant="ghost"
        size="sm"
        :class="[
          'text-xs cursor-pointer',
          effectiveItem.required
            ? 'bg-orange-100 text-orange-600 hover:bg-orange-200'
            : 'bg-gray-100 text-gray-500 hover:bg-gray-200',
        ]"
        @click="toggleRequired"
      >
        {{ effectiveItem.required ? '必填' : '可选' }}
      </Button>

      <slot name="extra-controls" :item="effectiveItem"></slot>

      <div
        v-if="
          effectiveConfig.lf &&
          effectiveConfig.nodeId &&
          !shouldHideValueSourceControls
        "
        class="flex items-center gap-1 shrink-0"
      >
        <Button
          variant="ghost"
          size="icon-sm"
          :class="
            cn(
              'shrink-0',
              (effectiveItem as any).isFixedValue
                ? 'bg-blue-50 border border-blue-300 text-blue-600'
                : 'border border-input text-muted-foreground',
            )
          "
          :title="
            (effectiveItem as any).isFixedValue
              ? '切换到节点属性'
              : '切换到固定值'
          "
          @click="toggleValueType"
        >
          <Edit
            v-if="(effectiveItem as any).isFixedValue"
            class="w-3.5 h-3.5"
          />
          <Link v-else class="w-3.5 h-3.5" />
        </Button>

        <Input
          v-if="(effectiveItem as any).isFixedValue"
          :model-value="(effectiveItem as any).fixedValue || ''"
          placeholder="输入固定值"
          class="h-7 text-xs w-32"
          @input="updateFixedValue"
        />

        <template v-else>
          <TooltipProvider v-if="shouldHideValueSourceControls">
            <Tooltip>
              <TooltipTrigger as-child>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled
                  class="shrink-0 cursor-not-allowed opacity-50 border border-input text-muted-foreground"
                >
                  <span class="truncate max-w-20 text-xs">已添加子节点</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top" align="center">
                <p>已添加子节点，不再支持输入</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <UpstreamNodeSelector
            v-else
            :open="isSelectorOpen"
            :upstream-nodes="upstreamNodesList"
            @update:open="isSelectorOpen = $event"
            @select="handleSelect"
          >
            <Button
              variant="ghost"
              size="sm"
              :class="
                cn(
                  'shrink-0 text-xs',
                  hasValueSource
                    ? 'border border-blue-300 bg-blue-50/50 text-blue-700'
                    : 'border border-input text-muted-foreground',
                )
              "
            >
              <span class="truncate max-w-20">{{ valueSourceDisplay }}</span>
              <div class="flex items-center gap-1 shrink-0">
                <Button
                  v-if="hasValueSource"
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
        </template>
      </div>

      <Button
        v-if="isObjectType"
        type="button"
        variant="ghost"
        size="icon-sm"
        class="hover:bg-blue-100 text-gray-400 hover:text-blue-500"
        title="添加子属性"
        @click="addChild"
      >
        <Plus class="w-3.5 h-3.5" />
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        class="hover:bg-red-100 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 mr-1"
        @click="emit('delete')"
      >
        <X class="w-3.5 h-3.5" />
      </Button>
    </div>

    <CollapsibleContent v-if="isObjectType && hasChildren">
      <template
        v-for="(child, index) in effectiveItem.children"
        :key="child.id"
      >
        <VariableItemBase
          :item="child"
          :depth="depth + 1"
          @update="(updatedChild: T) => updateChild(index, updatedChild)"
          @delete="deleteChild(index)"
        />
      </template>
    </CollapsibleContent>
  </Collapsible>
</template>
