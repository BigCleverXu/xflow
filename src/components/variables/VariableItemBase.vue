<script
  setup
  lang="ts"
  generic="
    T extends {
      id: string
      name: string
      type: DataType
      required?: boolean
      children?: T[]
    }
  "
>
import type { DataType } from '@/types/model/node'
import { DataType as DataTypeEnum } from '@/types/model/node'
import { ChevronDown, ChevronRight, Plus, X } from 'lucide-vue-next'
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
import { Button } from '@/components/ui/button'
import { TYPE_SELECT_OPTIONS } from '@/utils/dataTypeHelpers'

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
}

const props = withDefaults(defineProps<Props>(), {
  depth: 0,
  duplicateIds: () => new Set<string>(),
  emptyIds: () => new Set<string>(),
  showRequired: false,
  namePlaceholder: '名称',
  nameMaxLength: 20,
  disabled: false,
  createChild: undefined,
})

const emit = defineEmits<{
  (e: 'update', item: T): void
  (e: 'delete'): void
  (e: 'addChild'): void
}>()

const isObjectType = computed(() => props.item.type === DataTypeEnum.OBJECT)
const hasChildren = computed(
  () => props.item.children && props.item.children.length > 0,
)
const isOpen = ref(true)
const isDuplicate = computed(() => props.duplicateIds.has(props.item.id))
const isEmpty = computed(() => props.emptyIds.has(props.item.id))

const getNameError = computed(() => {
  if (isEmpty.value) return `${props.namePlaceholder}不能为空`
  if (isDuplicate.value) return '名称已存在'
  return ''
})

const hasError = computed(() => !!getNameError.value)

const updateName = (event: Event) => {
  const target = event.target as HTMLInputElement
  emit('update', {
    ...props.item,
    name: target.value,
  } as T)
}

const updateType = (value: unknown) => {
  if (typeof value !== 'string') return
  const newType = value as DataType
  const updatedItem: T = {
    ...props.item,
    type: newType,
  } as T
  if (newType === DataTypeEnum.OBJECT && !props.item.children) {
    ;(updatedItem as any).children = []
  }
  if (newType !== DataTypeEnum.OBJECT) {
    delete (updatedItem as any).children
  }
  emit('update', updatedItem)
}

const toggleRequired = () => {
  emit('update', {
    ...props.item,
    required: !props.item.required,
  } as T)
}

const updateChild = (index: number, child: T) => {
  const newChildren = [...(props.item.children || [])]
  newChildren[index] = child
  emit('update', {
    ...props.item,
    children: newChildren,
  } as T)
}

const deleteChild = (index: number) => {
  const newChildren = [...(props.item.children || [])]
  newChildren.splice(index, 1)
  emit('update', {
    ...props.item,
    children: newChildren,
  } as T)
}

const addChildToSelf = () => {
  if (props.createChild) {
    const newChild = props.createChild()
    const newChildren = [...(props.item.children || []), newChild]
    emit('update', {
      ...props.item,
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
            :model-value="item.name"
            :placeholder="namePlaceholder"
            :maxlength="nameMaxLength"
            :disabled="disabled"
            :class="[
              'h-7 text-xs w-28',
              hasError && 'ring-1 ring-red-300 border-red-300',
            ]"
            @input="updateName"
          />
          <span class="text-xs text-gray-400 w-8"
            >{{ item.name?.length || 0 }}/{{ nameMaxLength }}</span
          >
        </div>
        <p v-if="getNameError" class="text-xs font-medium text-red-500">
          {{ getNameError }}
        </p>
      </div>

      <Select :model-value="item.type" @update:model-value="updateType">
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
        v-if="showRequired"
        type="button"
        variant="ghost"
        size="sm"
        :class="[
          'text-xs cursor-pointer',
          item.required
            ? 'bg-orange-100 text-orange-600 hover:bg-orange-200'
            : 'bg-gray-100 text-gray-500 hover:bg-gray-200',
        ]"
        @click="toggleRequired"
      >
        {{ item.required ? '必填' : '可选' }}
      </Button>

      <slot name="extra-controls" :item="item"></slot>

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
      <VariableItemBase
        v-for="(child, index) in item.children"
        :key="child.id"
        :item="child"
        :depth="depth + 1"
        :duplicate-ids="duplicateIds"
        :empty-ids="emptyIds"
        :show-required="showRequired"
        :name-placeholder="namePlaceholder"
        :name-max-length="nameMaxLength"
        :create-child="createChild"
        @update="(updatedChild: T) => updateChild(index, updatedChild)"
        @delete="deleteChild(index)"
      />
    </CollapsibleContent>
  </Collapsible>
</template>
