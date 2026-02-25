<script setup lang="ts">
import type { InputVariable } from '@/types/model/node';
import { DataType } from '@/types/model/node';
import { FileOutput, Plus } from 'lucide-vue-next';
import { computed, toRef } from 'vue';
import Button from './ui/button/Button.vue';
import OutputVariableItem from './OutputVariableItem.vue';
import draggable from 'vuedraggable';
import { generateId } from '@/utils/typeUtils';
import { useUpstreamNodes } from '@/composables/useUpstreamNodes';

interface Props {
  modelValue: InputVariable[];
  lf: any;
  nodeId: string;
  title?: string;
  description?: string;
}

const props = withDefaults(defineProps<Props>(), {
  title: '输出变量',
  description: '定义工作流的最终输出结构，支持选择上游节点字段或固定值作为来源',
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: InputVariable[]): void;
}>();

const lfRef = toRef(props, 'lf');
const nodeIdRef = toRef(props, 'nodeId');

const { upstreamNodes } = useUpstreamNodes(lfRef, nodeIdRef);

const localModelValue = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

const createOutputVariable = (): InputVariable => ({
  id: generateId('var'),
  name: '',
  type: DataType.STRING,
  required: false,
});

const addVariable = () => {
  localModelValue.value = [...localModelValue.value, createOutputVariable()];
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
  const newChild = createOutputVariable();
  if (!variable.children) {
    variable.children = [];
  }
  variable.children.push(newChild);
  localModelValue.value = newList;
};
</script>

<template>
  <div class="output-variables-editor">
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
      <draggable
        v-model="localModelValue"
        item-key="id"
        ghost-class="bg-gray-100"
        handle=".cursor-move"
      >
        <template #item="{ element, index }">
          <OutputVariableItem
            :key="element.id"
            :variable="element"
            :depth="0"
            :upstream-nodes="upstreamNodes"
            @update="(updated) => updateVariable(index, updated)"
            @delete="deleteVariable(index)"
            @add-child="addChildToVariable(index)"
          />
        </template>
      </draggable>
    </div>

    <div
      v-else
      class="flex flex-col items-center justify-center py-8 border rounded-lg border-dashed bg-gray-50/50"
    >
      <FileOutput class="w-8 h-8 text-muted-foreground/50 mb-2" />
      <p class="text-xs text-muted-foreground mb-1">
        暂无输出变量
      </p>
      <p class="text-xs text-muted-foreground/70">
        点击上方按钮添加变量
      </p>
    </div>
  </div>
</template>
