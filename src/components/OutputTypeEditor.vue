<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { OutputTypeConfig, OutputTypeProperty } from '@/types/model/node'
import { DataType } from '@/types/model/node'
import { Plus, ChevronDown, ChevronRight } from 'lucide-vue-next'
import Button from './ui/button/Button.vue'
import OutputTypeItem from './OutputTypeItem.vue'
import { generateId } from '@/utils/typeUtils'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import Input from './ui/input/Input.vue'
import { TYPE_SELECT_OPTIONS } from '@/utils/dataTypeHelpers'
import { Collapsible, CollapsibleContent } from '@/components/ui/collapsible'

interface Props {
  modelValue: OutputTypeConfig
  title?: string
  description?: string
  showTitle?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: '输出类型',
  description: '定义反序列化输出的数据结构',
  showTitle: true,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: OutputTypeConfig): void
}>()

const OUTPUT_DATA_NAME = 'outputData'

const createDefaultProperty = (): OutputTypeProperty => ({
  id: generateId('prop'),
  name: OUTPUT_DATA_NAME,
  type: DataType.OBJECT,
})

const localModelValue = ref<OutputTypeConfig>({
  properties: props.modelValue?.properties
    ? [...props.modelValue.properties]
    : [createDefaultProperty()],
})

const isOpen = ref(true)

watch(
  () => props.modelValue,
  (newValue) => {
    if (JSON.stringify(newValue) !== JSON.stringify(localModelValue.value)) {
      localModelValue.value = {
        properties: newValue?.properties
          ? [...newValue.properties]
          : [createDefaultProperty()],
      }
    }
  },
  { deep: true },
)

watch(
  localModelValue,
  (newValue) => {
    if (JSON.stringify(newValue) !== JSON.stringify(props.modelValue)) {
      emit('update:modelValue', { ...newValue })
    }
  },
  { deep: true },
)

const rootProperty = computed(() => {
  const props = localModelValue.value.properties
  if (props && props.length > 0) {
    return props[0]
  }
  return createDefaultProperty()
})

const isObjectType = computed(() => rootProperty.value.type === DataType.OBJECT)
const hasChildren = computed(
  () => rootProperty.value.children && rootProperty.value.children.length > 0,
)

const updateRootProperty = (property: OutputTypeProperty) => {
  localModelValue.value = {
    ...localModelValue.value,
    properties: [property],
  }
}

const updateRootType = (newType: DataType) => {
  const root = rootProperty.value
  const updatedProperty: OutputTypeProperty = {
    ...root,
    type: newType,
  }
  if (newType === DataType.OBJECT) {
    updatedProperty.children = []
  } else {
    delete updatedProperty.children
  }
  updateRootProperty(updatedProperty)
}

const addChildToRoot = () => {
  const root = rootProperty.value
  if (root.type !== DataType.OBJECT) {
    return
  }
  const newChild: OutputTypeProperty = {
    id: generateId('prop'),
    name: '',
    type: DataType.STRING,
  }
  const updatedRoot: OutputTypeProperty = {
    ...root,
    children: [...(root.children || []), newChild],
  }
  updateRootProperty(updatedRoot)
}

const updateChild = (index: number, child: OutputTypeProperty) => {
  const root = rootProperty.value
  if (!root.children) return
  const newChildren = [...root.children]
  newChildren[index] = child
  updateRootProperty({
    ...root,
    children: newChildren,
  })
}

const deleteChild = (index: number) => {
  const root = rootProperty.value
  if (!root.children) return
  const newChildren = [...root.children]
  newChildren.splice(index, 1)
  updateRootProperty({
    ...root,
    children: newChildren,
  })
}

const findDuplicatesInLevel = (properties: OutputTypeProperty[]): string[] => {
  const nameCount = new Map<string, string[]>()

  properties.forEach((p) => {
    if (p.name && p.name.trim()) {
      const existing = nameCount.get(p.name) || []
      existing.push(p.id)
      nameCount.set(p.name, existing)
    }
  })

  const duplicateIds: string[] = []
  nameCount.forEach((ids) => {
    if (ids.length > 1) {
      duplicateIds.push(...ids)
    }
  })

  return duplicateIds
}

const findAllDuplicates = (properties: OutputTypeProperty[]): string[] => {
  const allDuplicates = findDuplicatesInLevel(properties)

  properties.forEach((p) => {
    if (p.children && p.children.length > 0) {
      allDuplicates.push(...findAllDuplicates(p.children))
    }
  })

  return allDuplicates
}

const duplicatePropertyIds = computed(() => {
  const root = rootProperty.value
  if (root.children && root.children.length > 0) {
    return new Set<string>(findAllDuplicates(root.children))
  }
  return new Set<string>()
})

const findEmptyNames = (properties: OutputTypeProperty[]): string[] => {
  const emptyIds: string[] = []

  properties.forEach((p) => {
    if (!p.name || p.name.trim() === '') {
      emptyIds.push(p.id)
    }
    if (p.children && p.children.length > 0) {
      emptyIds.push(...findEmptyNames(p.children))
    }
  })

  return emptyIds
}

const emptyPropertyIds = computed(() => {
  const root = rootProperty.value
  if (root.children && root.children.length > 0) {
    return new Set<string>(findEmptyNames(root.children))
  }
  return new Set<string>()
})
</script>

<template>
  <div class="output-type-editor">
    <div v-if="showTitle" class="mb-3">
      <div
        class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-1"
      >
        <h3 class="text-sm font-medium">
          {{ title }}
        </h3>
      </div>
      <p class="text-xs text-muted-foreground">
        {{ description }}
      </p>
    </div>

    <Collapsible
      v-model:open="isOpen"
      class="border rounded-md overflow-hidden"
    >
      <div
        class="flex items-start gap-1.5 py-1.5 border-b border-gray-100 hover:bg-gray-50/50 transition-colors group"
      >
        <button
          v-if="isObjectType && hasChildren"
          type="button"
          class="p-0.5 rounded hover:bg-gray-200 transition-colors shrink-0"
          @click="isOpen = !isOpen"
        >
          <ChevronDown v-if="isOpen" class="w-3.5 h-3.5 text-gray-500" />
          <ChevronRight v-else class="w-3.5 h-3.5 text-gray-500" />
        </button>
        <div v-else class="w-4"></div>

        <div class="flex items-center gap-1 shrink-0">
          <Input
            :model-value="rootProperty.name"
            disabled
            class="h-7 text-xs w-28 bg-gray-50"
          />
          <span class="text-xs text-gray-400 w-8"
            >{{ rootProperty.name?.length || 0 }}/20</span
          >
        </div>

        <Select
          :model-value="rootProperty.type"
          @update:model-value="(value) => updateRootType(value as DataType)"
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
          v-if="isObjectType"
          type="button"
          variant="ghost"
          size="icon-sm"
          class="hover:bg-blue-100 text-gray-400 hover:text-blue-500"
          title="添加子属性"
          @click="addChildToRoot"
        >
          <Plus class="w-3.5 h-3.5" />
        </Button>
      </div>

      <CollapsibleContent v-if="isObjectType && hasChildren">
        <OutputTypeItem
          v-for="(child, index) in rootProperty.children"
          :key="child.id"
          :property="child"
          :depth="1"
          :duplicate-property-ids="duplicatePropertyIds"
          :empty-property-ids="emptyPropertyIds"
          @update="(updated) => updateChild(index, updated)"
          @delete="deleteChild(index)"
        />
      </CollapsibleContent>
    </Collapsible>
  </div>
</template>
