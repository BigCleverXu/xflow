<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import type { InputVariable } from '@/types/model/node';
import { DataType } from '@/types/model/node';
import { FileInput, Plus, GripVertical } from 'lucide-vue-next';
import Button from './ui/button/Button.vue';
import InputVariableItem from './InputVariableItem.vue';
import draggable from 'vuedraggable';
import { generateId } from '@/utils/typeUtils';

interface Props {
  modelValue: InputVariable[];
  title?: string;
  description?: string;
}

const props = withDefaults(defineProps<Props>(), {
  title: '输入变量',
  description: '定义节点的输入参数，支持基本类型和嵌套对象结构',
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: InputVariable[]): void;
}>();

const localModelValue = ref<InputVariable[]>([...props.modelValue]);

watch(
  () => props.modelValue,
  (newValue) => {
    if (JSON.stringify(newValue) !== JSON.stringify(localModelValue.value)) {
      localModelValue.value = [...newValue];
    }
  },
  { deep: true }
);

watch(
  localModelValue,
  (newValue) => {
    if (JSON.stringify(newValue) !== JSON.stringify(props.modelValue)) {
      emit('update:modelValue', [...newValue]);
    }
  },
  { deep: true }
);

const createInputVariable = (): InputVariable => ({
  id: generateId('var'),
  name: '',
  type: DataType.STRING,
  required: false,
});

const addVariable = () => {
  localModelValue.value = [...localModelValue.value, createInputVariable()];
};

const updateVariable = (index: number, variable: InputVariable) => {
  const newList = [...localModelValue.value];
  newList[index] = variable;
  localModelValue.value = newList;
};

const deleteVariable = (index: number) => {
  const newList = [...localModelValue.value];
  newList.splice(index, 1);
  localModelValue.value = newList;
};

const addChildToVariable = (index: number) => {
  const newList = [...localModelValue.value];
  const variable = newList[index];
  const newChild = createInputVariable();
  if (!variable.children) {
    variable.children = [];
  }
  variable.children.push(newChild);
  localModelValue.value = newList;
};
</script>

<template>
  <div class="input-variables-editor">
    <div class="mb-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-1">
        <h3 class="text-sm font-medium">
          {{ title }}
        </h3>
        <Button
          variant="outline"
          size="sm"
          class="h-8 w-full sm:w-auto"
          @click="addVariable"
        >
          <Plus class="w-4 h-4 mr-1" />
          添加变量
        </Button>
      </div>
      <p class="text-xs text-muted-foreground">
        {{ description }}
      </p>
    </div>

    <div v-if="localModelValue.length > 0">
      <draggable
        v-model="localModelValue"
        item-key="id"
        class="space-y-3"
        ghost-class="bg-gray-100"
        drag-handle-class="cursor-move"
      >
        <template #item="{ element, index }">
          <div class="flex items-start gap-2">
            <div class="mt-1 drag-handle-class">
              <GripVertical class="w-4 h-4 text-gray-400" />
            </div>
            <InputVariableItem
              :key="element.id"
              :variable="element"
              :depth="0"
              @update="(updated) => updateVariable(index, updated)"
              @delete="deleteVariable(index)"
              @add-child="addChildToVariable(index)"
            />
          </div>
        </template>
      </draggable>
    </div>

    <div
      v-else
      class="flex flex-col items-center justify-center py-10 border rounded-lg border-dashed bg-gray-50/50"
    >
      <FileInput class="w-10 h-10 text-muted-foreground/50 mb-3" />
      <p class="text-sm text-muted-foreground mb-1">
        暂无输入变量
      </p>
      <p class="text-xs text-muted-foreground/70">
        点击上方按钮添加变量
      </p>
    </div>
  </div>
</template>
