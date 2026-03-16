<script setup lang="ts">
import type { OutputTypeProperty } from '@/types/model/node'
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
  property: OutputTypeProperty
  depth?: number
  duplicatePropertyIds?: Set<string>
  emptyPropertyIds?: Set<string>
}

const props = withDefaults(defineProps<Props>(), {
  depth: 0,
  duplicatePropertyIds: () => new Set<string>(),
  emptyPropertyIds: () => new Set<string>(),
})

const emit = defineEmits<{
  (e: 'update', property: OutputTypeProperty): void
  (e: 'delete'): void
  (e: 'addChild'): void
}>()

const isObjectType = computed(() => props.property.type === DataType.OBJECT)
const hasChildren = computed(
  () => props.property.children && props.property.children.length > 0,
)
const isOpen = ref(true)
const isDuplicate = computed(() =>
  props.duplicatePropertyIds.has(props.property.id),
)
const isEmpty = computed(() => props.emptyPropertyIds.has(props.property.id))

const getNameError = computed(() => {
  if (isEmpty.value) return '属性名称不能为空'
  if (isDuplicate.value) return '属性名已存在'

  const result = variableNameSchema.safeParse(props.property.name)
  if (!result.success) {
    return result.error.errors[0]?.message || ''
  }
  return ''
})

const hasError = computed(() => !!getNameError.value)

const updateName = (event: Event) => {
  const target = event.target as HTMLInputElement
  emit('update', {
    ...props.property,
    name: target.value,
  })
}

const updateType = (value: unknown) => {
  if (typeof value !== 'string') return
  const newType = value as DataType
  const updatedProperty: OutputTypeProperty = {
    ...props.property,
    type: newType,
  }
  if (newType === DataType.OBJECT && !props.property.children) {
    updatedProperty.children = []
  }
  if (newType !== DataType.OBJECT) {
    delete updatedProperty.children
  }
  emit('update', updatedProperty)
}

const updateChild = (index: number, child: OutputTypeProperty) => {
  const newChildren = [...(props.property.children || [])]
  newChildren[index] = child
  emit('update', {
    ...props.property,
    children: newChildren,
  })
}

const deleteChild = (index: number) => {
  const newChildren = [...(props.property.children || [])]
  newChildren.splice(index, 1)
  emit('update', {
    ...props.property,
    children: newChildren,
  })
}

const addChildToSelf = () => {
  const newChild: OutputTypeProperty = {
    id: generateId('prop'),
    name: '',
    type: DataType.STRING,
  }
  const newChildren = [...(props.property.children || []), newChild]
  emit('update', {
    ...props.property,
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
  <Collapsible v-model:open="isOpen" class="property-item">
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
            :model-value="property.name"
            placeholder="属性名称"
            maxlength="20"
            :class="[
              'h-7 text-xs w-28',
              hasError && 'ring-1 ring-red-300 border-red-300',
            ]"
            @input="updateName"
          />
          <span class="text-xs text-gray-400 w-8"
            >{{ property.name?.length || 0 }}/20</span
          >
        </div>
        <p v-if="getNameError" class="text-xs font-medium text-red-500">
          {{ getNameError }}
        </p>
      </div>

      <Select :model-value="property.type" @update:model-value="updateType">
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
      <OutputTypeItem
        v-for="(child, index) in property.children"
        :key="child.id"
        :property="child"
        :depth="depth + 1"
        :duplicate-property-ids="duplicatePropertyIds"
        :empty-property-ids="emptyPropertyIds"
        @update="(updatedChild) => updateChild(index, updatedChild)"
        @delete="deleteChild(index)"
      />
    </CollapsibleContent>
  </Collapsible>
</template>
