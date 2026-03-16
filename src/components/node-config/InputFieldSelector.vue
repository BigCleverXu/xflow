<script setup lang="ts">
import type { InputVariable } from '@/types/model/node'
import { DataType } from '@/types/model/node'
import { FileInput, Plus } from 'lucide-vue-next'
import { computed } from 'vue'
import Button from '@/components/ui/button/Button.vue'
import InputVariableWithSourceItem from '@/components/variables/InputVariableWithSourceItem.vue'
import { generateId } from '@/utils/typeUtils'
import { findAllDuplicates, findEmptyNames } from '@/utils/validationUtils'

interface Props {
  lf: any
  nodeId: string
  modelValue: InputVariable[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: InputVariable[]): void
}>()

const inputVariables = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const createInputVariable = (): InputVariable => ({
  id: generateId('var'),
  name: '',
  type: DataType.STRING,
  required: false,
})

const addVariable = () => {
  inputVariables.value = [...inputVariables.value, createInputVariable()]
}

const updateVariable = (index: number, variable: InputVariable) => {
  const newList = [...inputVariables.value]
  newList[index] = variable
  inputVariables.value = newList
}

const deleteVariable = (index: number) => {
  const newList = [...inputVariables.value]
  newList.splice(index, 1)
  inputVariables.value = newList
}

const addChildToVariable = (index: number) => {
  const newList = [...inputVariables.value]
  const variable = newList[index]
  const newChild = createInputVariable()
  if (!variable.children) {
    variable.children = []
  }
  variable.children.push(newChild)
  inputVariables.value = newList
}

const duplicateVariableIds = computed(() => {
  return new Set<string>(findAllDuplicates(inputVariables.value))
})

const emptyVariableIds = computed(() => {
  return new Set<string>(findEmptyNames(inputVariables.value))
})
</script>

<template>
  <div class="input-field-selector">
    <div class="mb-4">
      <div class="flex items-center justify-between mb-1">
        <h3 class="text-sm font-medium">输入变量</h3>
        <Button variant="outline" size="sm" class="h-8" @click="addVariable">
          <Plus class="w-4 h-4 mr-1" />
          添加变量
        </Button>
      </div>
      <p class="text-xs text-muted-foreground">
        定义输入变量并选择值来源（上游节点字段或固定值）
      </p>
    </div>

    <div
      v-if="inputVariables.length > 0"
      class="border rounded-md overflow-hidden"
    >
      <InputVariableWithSourceItem
        v-for="(variable, index) in inputVariables"
        :key="variable.id"
        :variable="variable"
        :depth="0"
        :lf="lf"
        :node-id="nodeId"
        :duplicate-variable-ids="duplicateVariableIds"
        :empty-variable-ids="emptyVariableIds"
        @update="(updated: InputVariable) => updateVariable(index, updated)"
        @delete="deleteVariable(index)"
        @add-child="addChildToVariable(index)"
      />
    </div>

    <div
      v-else
      class="flex flex-col items-center justify-center py-10 border rounded-lg border-dashed bg-gray-50/50"
    >
      <FileInput class="w-10 h-10 text-muted-foreground/50 mb-3" />
      <p class="text-sm text-muted-foreground mb-1">暂无输入变量</p>
      <p class="text-xs text-muted-foreground/70">点击上方按钮添加变量</p>
    </div>
  </div>
</template>
