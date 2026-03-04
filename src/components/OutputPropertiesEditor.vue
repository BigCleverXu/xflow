<script setup lang="ts">
  import { ref, watch, computed } from 'vue'
  import type { OutputProperty } from '@/types/model/node'
  import { DataType } from '@/types/model/node'
  import { FileOutput, Plus, GripVertical } from 'lucide-vue-next'
  import Button from './ui/button/Button.vue'
  import OutputPropertyItem from './OutputPropertyItem.vue'
  import draggable from 'vuedraggable'
  import { generateId } from '@/utils/typeUtils'

  interface Props {
    modelValue: OutputProperty[]
  }

  const props = defineProps<Props>()

  const emit = defineEmits<{
    (e: 'update:modelValue', value: OutputProperty[]): void
  }>()

  const localModelValue = ref<OutputProperty[]>([...props.modelValue])

  watch(
    () => props.modelValue,
    newValue => {
      if (JSON.stringify(newValue) !== JSON.stringify(localModelValue.value)) {
        localModelValue.value = [...newValue]
      }
    },
    { deep: true }
  )

  watch(
    localModelValue,
    newValue => {
      if (JSON.stringify(newValue) !== JSON.stringify(props.modelValue)) {
        emit('update:modelValue', [...newValue])
      }
    },
    { deep: true }
  )

  const createOutputProperty = (): OutputProperty => ({
    id: generateId('prop'),
    name: '',
    type: DataType.STRING,
    required: false
  })

  const addProperty = () => {
    localModelValue.value = [...localModelValue.value, createOutputProperty()]
  }

  const updateProperty = (index: number, property: OutputProperty) => {
    const newList = [...localModelValue.value]
    newList[index] = property
    localModelValue.value = newList
  }

  const deleteProperty = (index: number) => {
    const newList = [...localModelValue.value]
    newList.splice(index, 1)
    localModelValue.value = newList
  }

  const addChildToProperty = (index: number) => {
    const newList = [...localModelValue.value]
    const property = newList[index]
    const newChild = createOutputProperty()
    if (!property.children) {
      property.children = []
    }
    property.children.push(newChild)
    localModelValue.value = newList
  }

  const findDuplicatesInLevel = (properties: OutputProperty[]): string[] => {
    const nameCount = new Map<string, string[]>()

    properties.forEach(p => {
      if (p.name && p.name.trim()) {
        const existing = nameCount.get(p.name) || []
        existing.push(p.id)
        nameCount.set(p.name, existing)
      }
    })

    const duplicateIds: string[] = []
    nameCount.forEach(ids => {
      if (ids.length > 1) {
        duplicateIds.push(...ids)
      }
    })

    return duplicateIds
  }

  const findAllDuplicates = (properties: OutputProperty[]): string[] => {
    const allDuplicates = findDuplicatesInLevel(properties)

    properties.forEach(p => {
      if (p.children && p.children.length > 0) {
        allDuplicates.push(...findAllDuplicates(p.children))
      }
    })

    return allDuplicates
  }

  const duplicatePropertyIds = computed(() => {
    return new Set<string>(findAllDuplicates(localModelValue.value))
  })
</script>

<template>
  <div class="output-properties-editor">
    <div class="mb-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-1">
        <h3 class="text-sm font-medium">输出属性</h3>
        <Button variant="outline" size="sm" class="h-8 w-full sm:w-auto" @click="addProperty">
          <Plus class="w-4 h-4 mr-1" />
          添加属性
        </Button>
      </div>
      <p class="text-xs text-muted-foreground">定义对象输出类型的属性结构，支持嵌套对象</p>
    </div>

    <div v-if="localModelValue.length > 0">
      <draggable v-model="localModelValue" item-key="id" class="space-y-3" ghost-class="bg-gray-100" drag-handle-class="cursor-move">
        <template #item="{ element, index }">
          <div class="flex items-start gap-2">
            <div class="mt-1 drag-handle-class">
              <GripVertical class="w-4 h-4 text-gray-400" />
            </div>
            <OutputPropertyItem :key="element.id" :property="element" :depth="0" :duplicate-property-ids="duplicatePropertyIds" @update="updated => updateProperty(index, updated)" @delete="deleteProperty(index)" @add-child="addChildToProperty(index)" />
          </div>
        </template>
      </draggable>
    </div>

    <div v-else class="flex flex-col items-center justify-center py-10 border rounded-lg border-dashed bg-gray-50/50">
      <FileOutput class="w-10 h-10 text-muted-foreground/50 mb-3" />
      <p class="text-sm text-muted-foreground mb-1">暂无输出属性</p>
      <p class="text-xs text-muted-foreground/70">点击上方按钮添加属性</p>
    </div>
  </div>
</template>
