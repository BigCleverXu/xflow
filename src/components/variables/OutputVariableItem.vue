<script setup lang="ts">
import type { InputVariable } from '@/types/model/node'
import type { UpstreamNode } from '@/composables/useUpstreamNodes'
import { DataType } from '@/types/model/node'
import {
  ChevronDown,
  ChevronRight,
  Plus,
  X,
  Link,
  Unlink,
  Edit,
} from 'lucide-vue-next'
import { computed, ref, watch } from 'vue'
import { cn } from '@/lib/utils'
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { TYPE_SELECT_OPTIONS } from '@/utils/dataTypeHelpers'
import { generateId } from '@/utils/typeUtils'
import {
  getPropertyNameError,
  isInvalidPropertyName,
} from '@/utils/validationUtils'
import { shouldConvertType } from '@/utils/typeConversion'
import UpstreamNodeSelector from '@/components/selectors/UpstreamNodeSelector.vue'

interface Props {
  variable: InputVariable
  depth?: number
  upstreamNodes: UpstreamNode[]
  duplicateVariableIds?: Set<string>
  emptyVariableIds?: Set<string>
}

const props = withDefaults(defineProps<Props>(), {
  depth: 0,
  duplicateVariableIds: () => new Set(),
  emptyVariableIds: () => new Set(),
})

const emit = defineEmits<{
  (e: 'update', variable: InputVariable): void
  (e: 'delete'): void
  (e: 'addChild'): void
}>()

const isObjectType = computed(() => props.variable.type === DataType.OBJECT)
const hasChildren = computed(
  () => props.variable.children && props.variable.children.length > 0,
)
const isDuplicate = computed(() =>
  props.duplicateVariableIds.has(props.variable.id),
)
const isEmpty = computed(() => props.emptyVariableIds.has(props.variable.id))
const isInvalidName = computed(() =>
  isInvalidPropertyName(props.variable.name || ''),
)

const getNameError = computed(() => {
  if (isEmpty.value) return '变量名称不能为空'
  if (isDuplicate.value) return '变量名已存在'

  return getPropertyNameError(props.variable.name) || ''
})

const shouldDisableValueSource = computed(() => {
  return isObjectType.value && hasChildren.value
})

const isOpen = ref(false)
const isExpanded = ref(true)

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
    const node = props.upstreamNodes.find(
      (n) => n.id === props.variable.sourceNodeId,
    )
    if (node) {
      if (props.variable.sourceFieldPath) {
        return `${node.label}.${props.variable.sourceFieldPath}`
      }
      return node.label
    }
  }

  return '选择来源'
})

const hasValueSource = computed(() => {
  return props.variable.isFixedValue || props.variable.sourceNodeId
})

const updateName = (event: Event) => {
  const target = event.target as HTMLInputElement
  emit('update', {
    ...props.variable,
    name: target.value,
  })
}

const updateType = (value: unknown) => {
  if (typeof value !== 'string') return
  const newType = value as DataType
  const updatedVariable: InputVariable = {
    ...props.variable,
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

const updateChild = (index: number, child: InputVariable) => {
  const newChildren = [...(props.variable.children || [])]
  newChildren[index] = child
  emit('update', {
    ...props.variable,
    children: newChildren,
  })
}

const deleteChild = (index: number) => {
  const newChildren = [...(props.variable.children || [])]
  newChildren.splice(index, 1)
  emit('update', {
    ...props.variable,
    children: newChildren,
  })
}

const addChildToSelf = () => {
  const newChild: InputVariable = {
    id: generateId('var'),
    name: '',
    type: DataType.STRING,
  }
  const newChildren = [...(props.variable.children || []), newChild]
  emit('update', {
    ...props.variable,
    children: newChildren,
  })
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
</script>

<template>
  <Collapsible
    v-if="isObjectType"
    v-model:open="isExpanded"
    class="variable-item"
  >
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
        class="p-0.5 rounded hover:bg-gray-200 transition-colors shrink-0"
      >
        <ChevronDown
          v-if="isExpanded && hasChildren"
          class="w-3.5 h-3.5 text-gray-500"
        />
        <ChevronRight v-else class="w-3.5 h-3.5 text-gray-500" />
      </CollapsibleTrigger>

      <div class="flex flex-col gap-0.5 shrink-0">
        <div class="flex items-center gap-1">
          <Input
            :model-value="variable.name"
            placeholder="变量名称"
            maxlength="20"
            :class="
              cn(
                'h-7 text-xs w-28',
                (isDuplicate || isInvalidName || isEmpty) &&
                  'ring-1 ring-red-300 border-red-300',
              )
            "
            @input="updateName"
          />
          <span class="text-xs text-gray-400 w-8"
            >{{ variable.name?.length || 0 }}/20</span
          >
        </div>
        <span v-if="isEmpty" class="text-xs text-red-500"
          >变量名称不能为空</span
        >
        <span v-else-if="isDuplicate" class="text-xs text-red-500"
          >变量名已存在</span
        >
        <span v-else-if="isInvalidName" class="text-xs text-red-500">{{
          getNameError
        }}</span>
      </div>

      <Select :model-value="variable.type" @update:model-value="updateType">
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

      <div class="flex items-center gap-1 shrink-0">
        <Button
          variant="ghost"
          size="icon-sm"
          :class="
            cn(
              'shrink-0',
              variable.isFixedValue
                ? 'bg-blue-50 border border-blue-300 text-blue-600'
                : 'border border-input text-muted-foreground',
            )
          "
          :title="variable.isFixedValue ? '切换到节点属性' : '切换到固定值'"
          @click="toggleValueType"
        >
          <Edit v-if="variable.isFixedValue" class="w-3.5 h-3.5" />
          <Link v-else class="w-3.5 h-3.5" />
        </Button>

        <Input
          v-if="variable.isFixedValue"
          :model-value="variable.fixedValue || ''"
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
            :upstream-nodes="upstreamNodes"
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

      <Button
        variant="ghost"
        size="icon-sm"
        class="hover:bg-blue-100 text-gray-400 hover:text-blue-500 transition-colors shrink-0"
        title="添加子属性"
        @click="addChild"
      >
        <Plus class="w-3.5 h-3.5" />
      </Button>

      <Button
        variant="ghost"
        size="icon-sm"
        class="hover:bg-red-100 text-gray-400 hover:text-red-500 transition-colors shrink-0 opacity-0 group-hover:opacity-100 mr-1"
        @click="emit('delete')"
      >
        <X class="w-3.5 h-3.5" />
      </Button>
    </div>

    <CollapsibleContent>
      <OutputVariableItem
        v-for="(child, index) in variable.children"
        :key="child.id"
        :variable="child"
        :depth="depth + 1"
        :upstream-nodes="upstreamNodes"
        :duplicate-variable-ids="duplicateVariableIds"
        :empty-variable-ids="emptyVariableIds"
        @update="(updatedChild) => updateChild(index, updatedChild)"
        @delete="deleteChild(index)"
      />
    </CollapsibleContent>
  </Collapsible>

  <div v-else class="variable-item">
    <div
      :style="indentStyle"
      class="flex items-start gap-1.5 py-1.5 border-b border-gray-100 hover:bg-gray-50/50 transition-colors group"
    >
      <div v-if="depth > 0" class="flex items-center">
        <div class="w-4 h-4 flex items-center justify-center text-gray-300">
          <span class="text-xs">└</span>
        </div>
      </div>

      <div class="w-4"></div>

      <div class="flex flex-col gap-0.5 shrink-0">
        <div class="flex items-center gap-1">
          <Input
            :model-value="variable.name"
            placeholder="变量名称"
            maxlength="20"
            :class="
              cn(
                'h-7 text-xs w-28',
                (isDuplicate || isInvalidName || isEmpty) &&
                  'ring-1 ring-red-300 border-red-300',
              )
            "
            @input="updateName"
          />
          <span class="text-xs text-gray-400 w-8"
            >{{ variable.name?.length || 0 }}/20</span
          >
        </div>
        <span v-if="isEmpty" class="text-xs text-red-500"
          >变量名称不能为空</span
        >
        <span v-else-if="isDuplicate" class="text-xs text-red-500"
          >变量名已存在</span
        >
        <span v-else-if="isInvalidName" class="text-xs text-red-500">{{
          getNameError
        }}</span>
      </div>

      <Select :model-value="variable.type" @update:model-value="updateType">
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

      <div class="flex items-center gap-1 shrink-0">
        <Button
          variant="ghost"
          size="icon-sm"
          :class="
            cn(
              'shrink-0',
              variable.isFixedValue
                ? 'bg-blue-50 border border-blue-300 text-blue-600'
                : 'border border-input text-muted-foreground',
            )
          "
          :title="variable.isFixedValue ? '切换到节点属性' : '切换到固定值'"
          @click="toggleValueType"
        >
          <Edit v-if="variable.isFixedValue" class="w-3.5 h-3.5" />
          <Link v-else class="w-3.5 h-3.5" />
        </Button>

        <Input
          v-if="variable.isFixedValue"
          :model-value="variable.fixedValue || ''"
          placeholder="输入固定值"
          class="h-7 text-xs w-32"
          @input="updateFixedValue"
        />

        <UpstreamNodeSelector
          v-else
          :open="isOpen"
          :upstream-nodes="upstreamNodes"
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
      </div>

      <Button
        variant="ghost"
        size="icon-sm"
        class="hover:bg-red-100 text-gray-400 hover:text-red-500 transition-colors shrink-0 opacity-0 group-hover:opacity-100 mr-1"
        @click="emit('delete')"
      >
        <X class="w-3.5 h-3.5" />
      </Button>
    </div>
  </div>
</template>
