<script setup lang="ts">
import type { OutputTypeConfig, OutputTypeProperty } from '@/types/model/node'
import { DataType } from '@/types/model/node'
import {
  Plus,
  ChevronDown,
  ChevronRight,
  Braces,
  AlertCircle,
} from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import VariableItem from './VariableItemBase.vue'
import { generateId } from '@/utils/typeUtils'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import Input from '@/components/ui/input/Input.vue'
import { TYPE_SELECT_OPTIONS } from '@/utils/dataTypeHelpers'
import { Collapsible, CollapsibleContent } from '@/components/ui/collapsible'
import { findAllDuplicates, findEmptyNames } from '@/utils/validationUtils'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import MonacoEditor from '@/components/ui/monaco-editor/MonacoEditor.vue'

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

const createChildProperty = (): OutputTypeProperty => ({
  id: generateId('prop'),
  name: '',
  type: DataType.STRING,
})

const duplicatePropertyIds = computed(() => {
  const root = rootProperty.value
  if (root.children && root.children.length > 0) {
    return new Set<string>(findAllDuplicates(root.children))
  }
  return new Set<string>()
})

const emptyPropertyIds = computed(() => {
  const root = rootProperty.value
  if (root.children && root.children.length > 0) {
    return new Set<string>(findEmptyNames(root.children))
  }
  return new Set<string>()
})

const parseJsonToOutputType = (
  jsonValue: any,
  name: string,
): OutputTypeProperty => {
  const actualType = Array.isArray(jsonValue) ? 'array' : typeof jsonValue

  if (actualType === 'array') {
    const arrayProperty: OutputTypeProperty = {
      id: generateId('prop'),
      name,
      type: DataType.ARRAY,
    }
    if (jsonValue.length > 0) {
      const firstElement = jsonValue[0]
      const elementType = Array.isArray(firstElement)
        ? 'array'
        : typeof firstElement
      if (elementType === 'object' && firstElement !== null) {
        arrayProperty.children = [
          {
            id: generateId('prop'),
            name: '[0]',
            type: DataType.OBJECT,
            children: Object.keys(firstElement).map((key) =>
              parseJsonToOutputType(firstElement[key], key),
            ),
          },
        ]
      } else if (elementType === 'array') {
        arrayProperty.children = [parseJsonToOutputType(firstElement, '[0]')]
      } else {
        arrayProperty.children = [
          {
            id: generateId('prop'),
            name: '[0]',
            type:
              firstElement === null ? DataType.NULL : (elementType as DataType),
          },
        ]
      }
    }
    return arrayProperty
  }

  if (actualType === 'object' && jsonValue !== null) {
    const objectProperty: OutputTypeProperty = {
      id: generateId('prop'),
      name,
      type: DataType.OBJECT,
      children: Object.keys(jsonValue).map((key) =>
        parseJsonToOutputType(jsonValue[key], key),
      ),
    }
    return objectProperty
  }

  return {
    id: generateId('prop'),
    name,
    type: jsonValue === null ? DataType.NULL : (actualType as DataType),
  }
}

const parseJsonString = (jsonString: string): OutputTypeProperty | null => {
  try {
    const parsed = JSON.parse(jsonString)
    if (parsed === null || parsed === undefined) {
      return null
    }
    return parseJsonToOutputType(parsed, OUTPUT_DATA_NAME)
  } catch {
    return null
  }
}

const parseDialogOpen = ref(false)
const parseEditorValue = ref('')
const parseError = ref('')

const openParseDialog = () => {
  parseEditorValue.value = ''
  parseError.value = ''
  parseDialogOpen.value = true
}

const handleParseConfirm = () => {
  parseError.value = ''
  const result = parseJsonString(parseEditorValue.value)
  if (!result) {
    parseError.value = 'JSON 格式无效，请检查输入'
    return
  }
  updateRootProperty(result)
  parseDialogOpen.value = false
}

const handleParseCancel = () => {
  parseDialogOpen.value = false
  parseError.value = ''
}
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
          title="从 JSON 解析"
          @click="openParseDialog"
        >
          <Braces class="w-3.5 h-3.5" />
        </Button>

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
        <VariableItem
          v-for="(child, index) in rootProperty.children"
          :key="child.id"
          :item="child"
          :depth="1"
          :duplicate-ids="duplicatePropertyIds"
          :empty-ids="emptyPropertyIds"
          :show-required="false"
          name-placeholder="属性名称"
          :create-child="createChildProperty"
          @update="(updated: OutputTypeProperty) => updateChild(index, updated)"
          @delete="deleteChild(index)"
        />
      </CollapsibleContent>
    </Collapsible>

    <Dialog v-model:open="parseDialogOpen">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>从 JSON 解析对象结构</DialogTitle>
          <DialogDescription>
            输入 JSON 对象，程序将自动解析其结构并生成输出类型配置
          </DialogDescription>
        </DialogHeader>
        <div class="py-4">
          <MonacoEditor
            v-model="parseEditorValue"
            language="json"
            :min-height="'200px'"
            :max-height="'400px'"
            placeholder='输入 JSON 对象，如: { "name": "test", "value": 123 }'
          />
          <div
            v-if="parseError"
            class="mt-2 flex items-center gap-2 text-sm text-destructive"
          >
            <AlertCircle class="h-4 w-4" />
            <span>{{ parseError }}</span>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="handleParseCancel">取消</Button>
          <Button @click="handleParseConfirm">解析</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
