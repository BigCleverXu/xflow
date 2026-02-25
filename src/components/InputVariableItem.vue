<script setup lang="ts">
  import type { InputVariable } from '@/types/model/node'
  import { DataType } from '@/types/model/node'
  import { Plus, X, ChevronDown, ChevronRight, GripVertical } from 'lucide-vue-next'
  import { computed, ref } from 'vue'
  import Input from './ui/input/Input.vue'
  import Select from './ui/select/Select.vue'
  import SelectContent from './ui/select/SelectContent.vue'
  import SelectItem from './ui/select/SelectItem.vue'
  import SelectTrigger from './ui/select/SelectTrigger.vue'
  import SelectValue from './ui/select/SelectValue.vue'
  import { TYPE_SELECT_OPTIONS } from '@/utils/dataTypeHelpers'
  import { generateId } from '@/utils/typeUtils'

  interface Props {
    variable: InputVariable
    depth?: number
    showDragHandle?: boolean
  }

  const props = withDefaults(defineProps<Props>(), {
    depth: 0,
    showDragHandle: true
  })

  const emit = defineEmits<{
    (e: 'update', variable: InputVariable): void
    (e: 'delete'): void
    (e: 'addChild'): void
  }>()

  const isObjectType = computed(() => props.variable.type === DataType.OBJECT)
  const hasChildren = computed(() => props.variable.children && props.variable.children.length > 0)
  const isExpanded = ref(true)

  const toggleExpanded = () => {
    isExpanded.value = !isExpanded.value
  }

  const updateName = (event: Event) => {
    const target = event.target as HTMLInputElement
    emit('update', {
      ...props.variable,
      name: target.value
    })
  }

  const updateType = (value: unknown) => {
    if (typeof value !== 'string') return
    const newType = value as DataType
    const updatedVariable: InputVariable = {
      ...props.variable,
      type: newType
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
      required: !props.variable.required
    })
  }

  const updateChild = (index: number, child: InputVariable) => {
    const newChildren = [...(props.variable.children || [])]
    newChildren[index] = child
    emit('update', {
      ...props.variable,
      children: newChildren
    })
  }

  const deleteChild = (index: number) => {
    const newChildren = [...(props.variable.children || [])]
    newChildren.splice(index, 1)
    emit('update', {
      ...props.variable,
      children: newChildren
    })
  }

  const addChildToSelf = () => {
    const newChild: InputVariable = {
      id: generateId('var'),
      name: '',
      type: DataType.STRING,
      required: false
    }
    const newChildren = [...(props.variable.children || []), newChild]
    emit('update', {
      ...props.variable,
      children: newChildren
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
    paddingLeft: `${props.depth * 20}px`
  }))
</script>

<template>
  <div class="variable-item">
    <div
      :style="indentStyle"
      class="flex items-center gap-1.5 py-1.5 border-b border-gray-100 hover:bg-gray-50/50 transition-colors group"
    >
      <div v-if="depth > 0" class="flex items-center">
        <div class="w-4 h-4 flex items-center justify-center text-gray-300">
          <span class="text-xs">└</span>
        </div>
      </div>

      <div v-if="showDragHandle && depth === 0" class="cursor-move opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
        <GripVertical class="w-3.5 h-3.5 text-gray-400" />
      </div>
      <div v-else-if="depth === 0" class="w-3.5"></div>

      <button
        v-if="isObjectType"
        type="button"
        class="p-0.5 rounded hover:bg-gray-200 transition-colors shrink-0"
        @click="toggleExpanded"
      >
        <ChevronDown v-if="isExpanded && hasChildren" class="w-3.5 h-3.5 text-gray-500" />
        <ChevronRight v-else class="w-3.5 h-3.5 text-gray-500" />
      </button>
      <div v-else class="w-4"></div>

      <Input
        :model-value="variable.name"
        placeholder="变量名称"
        class="h-7 text-xs flex-1 min-w-0"
        @input="updateName"
      />

      <Select :model-value="variable.type" @update:model-value="updateType">
        <SelectTrigger class="w-20 h-7 text-xs shrink-0">
          <SelectValue placeholder="类型" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem v-for="option in TYPE_SELECT_OPTIONS" :key="option.value" :value="option.value">
            {{ option.label }}
          </SelectItem>
        </SelectContent>
      </Select>

      <button
        type="button"
        :class="[
          'px-1.5 py-0.5 text-xs rounded transition-colors cursor-pointer shrink-0',
          variable.required
            ? 'bg-orange-100 text-orange-600 hover:bg-orange-200'
            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
        ]"
        @click="toggleRequired"
      >
        {{ variable.required ? '必填' : '可选' }}
      </button>

      <button
        v-if="isObjectType"
        type="button"
        class="p-1 rounded hover:bg-blue-100 text-gray-400 hover:text-blue-500 transition-colors shrink-0"
        title="添加子属性"
        @click="addChild"
      >
        <Plus class="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        class="p-1 rounded hover:bg-red-100 text-gray-400 hover:text-red-500 transition-colors shrink-0 opacity-0 group-hover:opacity-100"
        @click="emit('delete')"
      >
        <X class="w-3.5 h-3.5" />
      </button>
    </div>

    <template v-if="isObjectType && hasChildren && isExpanded">
      <InputVariableItem
        v-for="(child, index) in variable.children"
        :key="child.id"
        :variable="child"
        :depth="depth + 1"
        :show-drag-handle="false"
        @update="updatedChild => updateChild(index, updatedChild)"
        @delete="deleteChild(index)"
      />
    </template>
  </div>
</template>
