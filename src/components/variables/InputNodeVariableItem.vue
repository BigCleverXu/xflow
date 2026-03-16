<script setup lang="ts">
import type { InputVariable } from '@/types/model/node'
import { DataType } from '@/types/model/node'
import { Plus, X } from 'lucide-vue-next'
import { computed } from 'vue'
import Button from '@/components/ui/button/Button.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import { TYPE_SELECT_OPTIONS } from '@/utils/dataTypeHelpers'
import { generateId } from '@/utils/typeUtils'
import ValueSourceSelector from '@/components/selectors/ValueSourceSelector.vue'
import type { ValueSource } from '@/types/model/node'

interface Props {
  variable: InputVariable
  depth?: number
  lf: any
  nodeId: string
}

const props = withDefaults(defineProps<Props>(), {
  depth: 0,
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
const isRootLevel = computed(() => props.depth === 0)

const valueSource = computed<ValueSource>({
  get: (): ValueSource => ({
    valueType: props.variable.isFixedValue ? 'fixed' : 'node',
    sourceNodeId: props.variable.sourceNodeId,
    sourceFieldPath: props.variable.sourceFieldPath,
    fixedValue: props.variable.fixedValue,
  }),
  set: (newValue: ValueSource) => {
    emit('update', {
      ...props.variable,
      isFixedValue: newValue.valueType === 'fixed',
      fixedValue:
        newValue.valueType === 'fixed' ? newValue.fixedValue : undefined,
      sourceNodeId:
        newValue.valueType === 'node' ? newValue.sourceNodeId : undefined,
      sourceFieldPath:
        newValue.valueType === 'node' ? newValue.sourceFieldPath : undefined,
    })
  },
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

const addChild = () => {
  emit('addChild')
}
</script>

<template>
  <div class="variable-item">
    <div
      :class="[
        'bg-white border rounded-lg p-3 shadow-sm transition-all',
        isRootLevel ? '' : 'ml-4 pl-3 border-l-2 border-blue-200 bg-gray-50/50',
      ]"
    >
      <div class="flex items-center gap-2 mb-2">
        <Input
          :model-value="variable.name"
          placeholder="变量名称"
          class="h-8 text-sm flex-1"
          @input="updateName"
        />
        <Button
          variant="ghost"
          size="icon-sm"
          class="shrink-0 text-muted-foreground hover:text-destructive"
          @click="emit('delete')"
        >
          <X class="w-4 h-4" />
        </Button>
      </div>

      <div class="flex items-center gap-2">
        <Select :model-value="variable.type" @update:model-value="updateType">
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
          type="button"
          variant="ghost"
          size="sm"
          :class="[
            'px-2 py-0.5 text-xs rounded-full transition-colors cursor-pointer shrink-0',
            variable.required
              ? 'bg-orange-100 text-orange-600 hover:bg-orange-200'
              : 'bg-gray-100 text-gray-500 hover:bg-gray-200',
          ]"
          @click="toggleRequired"
        >
          {{ variable.required ? '必填' : '可选' }}
        </Button>
      </div>

      <div class="mt-2">
        <ValueSourceSelector
          v-model="valueSource"
          :lf="lf"
          :node-id="nodeId"
          placeholder="选择值来源..."
        />
      </div>

      <template v-if="isObjectType">
        <div class="mt-3">
          <Button
            variant="ghost"
            size="sm"
            class="h-7 text-xs text-muted-foreground hover:text-primary"
            @click="addChild"
          >
            <Plus class="w-3 h-3 mr-1" />
            添加子属性
          </Button>
        </div>

        <div v-if="hasChildren" class="space-y-2 mt-2">
          <InputNodeVariableItem
            v-for="(child, index) in variable.children"
            :key="child.id"
            :variable="child"
            :depth="depth + 1"
            :lf="lf"
            :node-id="nodeId"
            @update="(updatedChild) => updateChild(index, updatedChild)"
            @delete="deleteChild(index)"
            @add-child="
              () => {
                const newChild: InputVariable = {
                  id: generateId('var'),
                  name: '',
                  type: DataType.STRING,
                  required: false,
                }
                const newChildren = [...(variable.children || []), newChild]
                emit('update', { ...variable, children: newChildren })
              }
            "
          />
        </div>
      </template>
    </div>
  </div>
</template>
