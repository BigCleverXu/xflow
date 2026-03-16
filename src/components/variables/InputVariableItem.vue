<script setup lang="ts">
import type { InputVariable } from '@/types/model/node'
import { DataType } from '@/types/model/node'
import { Plus, X, ChevronDown, ChevronRight } from 'lucide-vue-next'
import { computed, ref } from 'vue'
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
import { TYPE_SELECT_OPTIONS } from '@/utils/dataTypeHelpers'
import { generateId } from '@/utils/typeUtils'
import { variableNameSchema } from '@/schemas/variableSchema'
import { Button } from '@/components/ui/button'

interface Props {
  variable: InputVariable
  depth?: number
  duplicateVariableIds?: Set<string>
  emptyVariableIds?: Set<string>
}

const props = withDefaults(defineProps<Props>(), {
  depth: 0,
  duplicateVariableIds: () => new Set<string>(),
  emptyVariableIds: () => new Set<string>(),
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
const isOpen = ref(true)
const isDuplicate = computed(() =>
  props.duplicateVariableIds.has(props.variable.id),
)
const isEmpty = computed(() => props.emptyVariableIds.has(props.variable.id))

const getNameError = computed(() => {
  if (isEmpty.value) return '变量名称不能为空'
  if (isDuplicate.value) return '变量名已存在'

  const result = variableNameSchema.safeParse(props.variable.name)
  if (!result.success) {
    return result.error.errors[0]?.message || ''
  }
  return ''
})

const hasError = computed(() => !!getNameError.value)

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

const toggleRequired = () => {
  emit('update', {
    ...props.variable,
    required: !props.variable.required,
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
    required: false,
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
            :model-value="variable.name"
            placeholder="变量名称"
            maxlength="20"
            :class="[
              'h-7 text-xs w-28',
              hasError && 'ring-1 ring-red-300 border-red-300',
            ]"
            @input="updateName"
          />
          <span class="text-xs text-gray-400 w-8"
            >{{ variable.name?.length || 0 }}/20</span
          >
        </div>
        <p v-if="getNameError" class="text-xs font-medium text-red-500">
          {{ getNameError }}
        </p>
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

      <Button
        type="button"
        variant="ghost"
        size="sm"
        :class="[
          'text-xs cursor-pointer',
          variable.required
            ? 'bg-orange-100 text-orange-600 hover:bg-orange-200'
            : 'bg-gray-100 text-gray-500 hover:bg-gray-200',
        ]"
        @click="toggleRequired"
      >
        {{ variable.required ? '必填' : '可选' }}
      </Button>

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
      <InputVariableItem
        v-for="(child, index) in variable.children"
        :key="child.id"
        :variable="child"
        :depth="depth + 1"
        :duplicate-variable-ids="duplicateVariableIds"
        :empty-variable-ids="emptyVariableIds"
        @update="(updatedChild) => updateChild(index, updatedChild)"
        @delete="deleteChild(index)"
      />
    </CollapsibleContent>
  </Collapsible>
</template>
