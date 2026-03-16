<script setup lang="ts">
import type { OutputProperty } from '@/types/model/node'
import { DataType } from '@/types/model/node'
import { Plus, X, ChevronDown, ChevronRight } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import Button from '@/components/ui/button/Button.vue'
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
import { FormMessage } from '@/components/ui/form'

interface Props {
  property: OutputProperty
  depth?: number
  duplicatePropertyIds?: Set<string>
}

const props = withDefaults(defineProps<Props>(), {
  depth: 0,
  duplicatePropertyIds: () => new Set<string>(),
})

const emit = defineEmits<{
  (e: 'update', property: OutputProperty): void
  (e: 'delete'): void
  (e: 'addChild'): void
}>()

const isObjectType = computed(() => props.property.type === DataType.OBJECT)
const hasChildren = computed(
  () => props.property.children && props.property.children.length > 0,
)
const isRootLevel = computed(() => props.depth === 0)
const isOpen = ref(true)
const isDuplicate = computed(() =>
  props.duplicatePropertyIds.has(props.property.id),
)

const getNameError = computed(() => {
  if (isDuplicate.value) return '属性名已存在'
  if (!props.property.name) return ''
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
  const updatedProperty: OutputProperty = {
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

const toggleRequired = () => {
  emit('update', {
    ...props.property,
    required: !props.property.required,
  })
}

const updateChild = (index: number, child: OutputProperty) => {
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

const addChild = () => {
  emit('addChild')
}
</script>

<template>
  <Collapsible v-if="isObjectType" v-model:open="isOpen" class="property-item">
    <div
      :class="[
        'bg-white border rounded-lg p-3 shadow-sm transition-all duration-200 hover:shadow-md',
        isRootLevel
          ? ''
          : 'ml-4 pl-3 border-l-2 border-green-200 bg-gray-50/50',
      ]"
    >
      <div class="flex items-center gap-2 mb-2">
        <CollapsibleTrigger
          v-if="hasChildren"
          class="p-1 rounded-md hover:bg-gray-100 transition-colors shrink-0"
        >
          <ChevronDown v-if="isOpen" class="w-4 h-4 text-gray-500" />
          <ChevronRight v-else class="w-4 h-4 text-gray-500" />
        </CollapsibleTrigger>
        <div v-else class="w-5"></div>

        <div class="flex flex-col gap-0.5 flex-1">
          <Input
            :model-value="property.name"
            placeholder="属性名称"
            class="h-8 text-sm transition-all duration-200"
            :class="{
              'ring-green-200 ring-offset-2 ring-1': property.required,
              'ring-1 ring-red-300 border-red-300': hasError,
            }"
            @input="updateName"
          />
          <p v-if="getNameError" class="text-xs font-medium text-red-500">
            {{ getNameError }}
          </p>
        </div>

        <Button
          variant="ghost"
          size="icon-sm"
          class="shrink-0 text-muted-foreground hover:text-destructive transition-colors duration-200"
          @click="emit('delete')"
        >
          <X class="w-4 h-4" />
        </Button>
      </div>

      <div class="flex items-center gap-2">
        <Select :model-value="property.type" @update:model-value="updateType">
          <SelectTrigger class="flex-1 h-8 text-sm">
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
          variant="ghost"
          size="sm"
          :class="[
            'px-2 py-0.5 text-xs rounded-full transition-colors cursor-pointer shrink-0 font-medium',
            property.required
              ? 'bg-green-100 text-green-600 hover:bg-green-200'
              : 'bg-gray-100 text-gray-500 hover:bg-gray-200',
          ]"
          @click="toggleRequired"
        >
          {{ property.required ? '必填' : '可选' }}
        </Button>
      </div>

      <div class="mt-3">
        <Button
          variant="ghost"
          size="sm"
          class="h-7 text-xs text-muted-foreground hover:text-primary transition-colors duration-200"
          @click="addChild"
        >
          <Plus class="w-3 h-3 mr-1" />
          添加子属性
        </Button>
      </div>

      <CollapsibleContent v-if="hasChildren" class="space-y-2 mt-2">
        <OutputPropertyItem
          v-for="(child, index) in property.children"
          :key="child.id"
          :property="child"
          :depth="depth + 1"
          :duplicate-property-ids="duplicatePropertyIds"
          @update="(updatedChild) => updateChild(index, updatedChild)"
          @delete="deleteChild(index)"
          @add-child="
            () => {
              const newChild: OutputProperty = {
                id: generateId('prop'),
                name: '',
                type: DataType.STRING,
                required: false,
              }
              const newChildren = [...(property.children || []), newChild]
              emit('update', { ...property, children: newChildren })
            }
          "
        />
      </CollapsibleContent>
    </div>
  </Collapsible>

  <div v-else class="property-item">
    <div
      :class="[
        'bg-white border rounded-lg p-3 shadow-sm transition-all duration-200 hover:shadow-md',
        isRootLevel
          ? ''
          : 'ml-4 pl-3 border-l-2 border-green-200 bg-gray-50/50',
      ]"
    >
      <div class="flex items-center gap-2 mb-2">
        <div class="w-5"></div>

        <div class="flex flex-col gap-0.5 flex-1">
          <Input
            :model-value="property.name"
            placeholder="属性名称"
            class="h-8 text-sm transition-all duration-200"
            :class="{
              'ring-green-200 ring-offset-2 ring-1': property.required,
              'ring-1 ring-red-300 border-red-300': hasError,
            }"
            @input="updateName"
          />
          <FormMessage v-if="getNameError" class="text-xs">{{
            getNameError
          }}</FormMessage>
        </div>

        <Button
          variant="ghost"
          size="icon-sm"
          class="shrink-0 text-muted-foreground hover:text-destructive transition-colors duration-200"
          @click="emit('delete')"
        >
          <X class="w-4 h-4" />
        </Button>
      </div>

      <div class="flex items-center gap-2">
        <Select :model-value="property.type" @update:model-value="updateType">
          <SelectTrigger class="flex-1 h-8 text-sm">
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
          variant="ghost"
          size="sm"
          :class="[
            'px-2 py-0.5 text-xs rounded-full transition-colors cursor-pointer shrink-0 font-medium',
            property.required
              ? 'bg-green-100 text-green-600 hover:bg-green-200'
              : 'bg-gray-100 text-gray-500 hover:bg-gray-200',
          ]"
          @click="toggleRequired"
        >
          {{ property.required ? '必填' : '可选' }}
        </Button>
      </div>
    </div>
  </div>
</template>
