<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { InputVariable } from '@/types/model/node';
import { DataType } from '@/types/model/node';
import { FileInput, Plus } from 'lucide-vue-next';
import Button from './ui/button/Button.vue';
import InputVariableItem from './InputVariableItem.vue';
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

const findDuplicatesInLevel = (variables: InputVariable[]): string[] => {
  const nameCount = new Map<string, string[]>();
  
  variables.forEach((v) => {
    if (v.name && v.name.trim()) {
      const existing = nameCount.get(v.name) || [];
      existing.push(v.id);
      nameCount.set(v.name, existing);
    }
  });
  
  const duplicateIds: string[] = [];
  nameCount.forEach((ids) => {
    if (ids.length > 1) {
      duplicateIds.push(...ids);
    }
  });
  
  return duplicateIds;
};

const findAllDuplicates = (variables: InputVariable[]): string[] => {
  const allDuplicates = findDuplicatesInLevel(variables);
  
  variables.forEach((v) => {
    if (v.children && v.children.length > 0) {
      allDuplicates.push(...findAllDuplicates(v.children));
    }
  });
  
  return allDuplicates;
};

const duplicateVariableIds = computed(() => {
  return new Set<string>(findAllDuplicates(localModelValue.value));
});

const findEmptyNames = (variables: InputVariable[]): string[] => {
  const emptyIds: string[] = [];
  
  variables.forEach((v) => {
    if (!v.name || v.name.trim() === '') {
      emptyIds.push(v.id);
    }
    if (v.children && v.children.length > 0) {
      emptyIds.push(...findEmptyNames(v.children));
    }
  });
  
  return emptyIds;
};

const emptyVariableIds = computed(() => {
  return new Set<string>(findEmptyNames(localModelValue.value));
});
</script>

<template>
  <div class="input-variables-editor">
    <div class="mb-3">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-1">
        <h3 class="text-sm font-medium">
          {{ title }}
        </h3>
        <Button
          variant="outline"
          size="sm"
          class="h-7 w-full sm:w-auto text-xs"
          @click="addVariable"
        >
          <Plus class="w-3.5 h-3.5 mr-1" />
          添加变量
        </Button>
      </div>
      <p class="text-xs text-muted-foreground">
        {{ description }}
      </p>
    </div>

    <div v-if="localModelValue.length > 0" class="border rounded-md overflow-hidden">
      <InputVariableItem
        v-for="(element, index) in localModelValue"
        :key="element.id"
        :variable="element"
        :depth="0"
        :duplicate-variable-ids="duplicateVariableIds"
        :empty-variable-ids="emptyVariableIds"
        @update="(updated) => updateVariable(index, updated)"
        @delete="deleteVariable(index)"
        @add-child="addChildToVariable(index)"
      />
    </div>

    <div
      v-else
      class="flex flex-col items-center justify-center py-8 border rounded-lg border-dashed bg-gray-50/50"
    >
      <FileInput class="w-8 h-8 text-muted-foreground/50 mb-2" />
      <p class="text-xs text-muted-foreground mb-1">
        暂无输入变量
      </p>
      <p class="text-xs text-muted-foreground/70">
        点击上方按钮添加变量
      </p>
    </div>
  </div>
</template>
