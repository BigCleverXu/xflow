<script setup lang="ts">
import type { InputVariable } from '@/types/model/node'
import type { UpstreamNode } from '@/composables/useUpstreamNodes'
import { DataType } from '@/types/model/node'
import { Link, Unlink, Edit, ChevronDown } from 'lucide-vue-next'
import { computed, ref, toRef, watch } from 'vue'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import Input from '@/components/ui/input/Input.vue'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { generateId } from '@/utils/typeUtils'
import { shouldConvertType } from '@/utils/typeConversion'
import { useUpstreamNodes } from '@/composables/useUpstreamNodes'
import UpstreamNodeSelector from '@/components/selectors/UpstreamNodeSelector.vue'
import VariableItemBase from './VariableItemBase.vue'

interface Props {
  variable: InputVariable
  depth?: number
  duplicateVariableIds?: Set<string>
  emptyVariableIds?: Set<string>
  upstreamNodes?: UpstreamNode[]
  lf?: any
  nodeId?: string
}

const props = withDefaults(defineProps<Props>(), {
  depth: 0,
  duplicateVariableIds: () => new Set<string>(),
  emptyVariableIds: () => new Set<string>(),
  upstreamNodes: undefined,
  lf: undefined,
  nodeId: undefined,
})

const emit = defineEmits<{
  (e: 'update', variable: InputVariable): void
  (e: 'delete'): void
  (e: 'addChild'): void
}>()

const lfRef = toRef(props, 'lf')
const nodeIdRef = toRef(props, 'nodeId')

const { upstreamNodes: computedUpstreamNodes } = useUpstreamNodes(
  lfRef,
  nodeIdRef,
)

const upstreamNodesList = computed(() => {
  if (props.upstreamNodes) {
    return props.upstreamNodes
  }
  return computedUpstreamNodes.value
})

const isObjectType = computed(() => props.variable.type === DataType.OBJECT)
const hasChildren = computed(
  () => props.variable.children && props.variable.children.length > 0,
)

const shouldDisableValueSource = computed(() => {
  return isObjectType.value && hasChildren.value
})

const isOpen = ref(false)

watch(hasChildren, (newVal) => {
  if (
    newVal &&
    (props.variable.sourceNodeId || props.variable.sourceFieldPath)
  ) {
    clearValueSource()
  }
})

const valueSourceDisplay = computed<string>(() => {
  if (props.variable.sourceNodeId) {
    const node = upstreamNodesList.value.find(
      (n) => n.id === props.variable.sourceNodeId,
    )
    if (node) {
      if (props.variable.sourceFieldPath) {
        return `${node.label}.${props.variable.sourceFieldPath}`
      }
      return node.label
    }
  }
  if (props.variable.isFixedValue) {
    return '固定值'
  }
  return '选择来源'
})

const hasValueSource = computed(() => {
  return props.variable.isFixedValue || props.variable.sourceNodeId
})

const toggleValueType = () => {
  const newType = props.variable.isFixedValue ? false : true
  if (newType) {
    emit('update', {
      ...props.variable,
      isFixedValue: true,
      fixedValue: props.variable.fixedValue || '',
      sourceNodeId: undefined,
      sourceFieldPath: undefined,
    })
  } else {
    emit('update', {
      ...props.variable,
      isFixedValue: false,
      fixedValue: undefined,
      sourceNodeId: undefined,
      sourceFieldPath: undefined,
    })
  }
}

const updateFixedValue = (event: Event) => {
  const target = event.target as HTMLInputElement
  emit('update', {
    ...props.variable,
    fixedValue: target.value,
  })
}

const handleSelect = (selection: {
  nodeId: string
  fieldPath?: string
  dataType?: DataType
}) => {
  const sourceDataType = selection.dataType || DataType.ANY
  const currentType = props.variable.type
  const newType = shouldConvertType(currentType, sourceDataType)
    ? sourceDataType
    : currentType

  const updatedVariable: InputVariable = {
    ...props.variable,
    sourceNodeId: selection.nodeId,
    sourceFieldPath: selection.fieldPath,
    isFixedValue: false,
    fixedValue: undefined,
    type: newType,
  }

  if (newType === DataType.OBJECT && !props.variable.children) {
    updatedVariable.children = []
  }
  if (newType !== DataType.OBJECT) {
    delete updatedVariable.children
  }

  emit('update', updatedVariable)
}

const clearValueSource = () => {
  emit('update', {
    ...props.variable,
    sourceNodeId: undefined,
    sourceFieldPath: undefined,
    isFixedValue: false,
    fixedValue: undefined,
  })
}

const createChild = (): InputVariable => ({
  id: generateId('var'),
  name: '',
  type: DataType.STRING,
  required: false,
})
</script>

<template>
  <VariableItemBase
    :item="variable"
    :depth="depth"
    :duplicate-ids="duplicateVariableIds"
    :empty-ids="emptyVariableIds"
    :show-required="false"
    name-placeholder="变量名称"
    :create-child="createChild"
    @update="(updated: InputVariable) => emit('update', updated)"
    @delete="emit('delete')"
    @add-child="emit('addChild')"
  >
    <template #extra-controls="{ item: slotItem }">
      <div class="flex items-center gap-1 shrink-0">
        <Button
          variant="ghost"
          size="icon-sm"
          :class="
            cn(
              'shrink-0',
              slotItem.isFixedValue
                ? 'bg-blue-50 border border-blue-300 text-blue-600'
                : 'border border-input text-muted-foreground',
            )
          "
          :title="slotItem.isFixedValue ? '切换到节点属性' : '切换到固定值'"
          @click="toggleValueType"
        >
          <Edit v-if="slotItem.isFixedValue" class="w-3.5 h-3.5" />
          <Link v-else class="w-3.5 h-3.5" />
        </Button>

        <Input
          v-if="slotItem.isFixedValue"
          :model-value="slotItem.fixedValue || ''"
          placeholder="输入固定值"
          class="h-7 text-xs w-32"
          @input="updateFixedValue"
        />

        <template v-else>
          <TooltipProvider v-if="shouldDisableValueSource">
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
            :open="isOpen"
            :upstream-nodes="upstreamNodesList"
            @update:open="isOpen = $event"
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
              <Link v-if="hasValueSource" class="w-3 h-3" />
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
    </template>
  </VariableItemBase>
</template>
