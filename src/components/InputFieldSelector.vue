<script setup lang="ts">
import type { InputVariable, OutputProperty } from '@/types/model/node';
import { DataType } from '@/types/model/node';
import { FileInput, Plus } from 'lucide-vue-next';
import { computed, ref, watch } from 'vue';
import Button from './ui/button/Button.vue';
import InputNodeVariableItem from './InputNodeVariableItem.vue';

interface Props {
  lf: any;
  nodeId: string;
  modelValue: InputVariable[];
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: InputVariable[]): void;
}>();

interface UpstreamNode {
  id: string;
  label: string;
  type: string;
  outputType: DataType;
  outputProperties?: OutputProperty[];
  distance?: number;
}

const inputVariables = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

const upstreamNodes = ref<UpstreamNode[]>([]);

const getAllUpstreamNodes = (): UpstreamNode[] => {
  if (!props.lf || !props.nodeId) return [];

  const graphData = props.lf.getGraphData() as any;
  const edges = graphData.edges || [];
  const nodes = graphData.nodes || [];

  const visitedIds = new Set<string>();
  const result: UpstreamNode[] = [];

  const findUpstreamNodes = (currentNodeId: string, distance: number) => {
    const directUpstreamIds = edges
      .filter((edge: any) => edge.targetNodeId === currentNodeId)
      .map((edge: any) => edge.sourceNodeId);

    for (const sourceId of directUpstreamIds) {
      if (visitedIds.has(sourceId)) {
        continue;
      }
      visitedIds.add(sourceId);

      const node = nodes.find((n: any) => n.id === sourceId);
      if (node) {
        const label = typeof node.text === 'string' ? node.text : node.text?.value || node.type;
        const properties = node.properties || {};
        const nodeType = node.type;
        const isStartNode = nodeType === 'start-node';

        let outputType = properties.outputDataType || DataType.ANY;
        let outputProperties = properties.outputProperties || properties.outputDataConfig?.properties;

        if (isStartNode) {
          const inputVars = properties.inputVariables || [];
          if (inputVars.length > 0) {
            outputType = DataType.OBJECT;
            outputProperties = convertInputVariablesToOutputProperties(inputVars);
          }
        }

        result.push({
          id: node.id,
          label,
          type: nodeType,
          outputType,
          outputProperties,
          distance,
        });

        findUpstreamNodes(sourceId, distance + 1);
      }
    }
  };

  findUpstreamNodes(props.nodeId, 1);

  return result.sort((a, b) => (a.distance || 0) - (b.distance || 0));
};

const getUpstreamNodes = (): UpstreamNode[] => {
  return getAllUpstreamNodes();
};

const convertInputVariablesToOutputProperties = (inputVariables: InputVariable[]): OutputProperty[] => {
  return inputVariables.map((variable) => ({
    id: variable.id,
    name: variable.name,
    type: variable.type,
    required: variable.required,
    children: variable.children ? convertInputVariablesToOutputProperties(variable.children) : undefined,
  }));
};

const generateId = (): string => {
  return `var_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
};

const addVariable = () => {
  const newVariable: InputVariable = {
    id: generateId(),
    name: '',
    type: DataType.STRING,
    required: false,
  };
  inputVariables.value = [...inputVariables.value, newVariable];
};

const updateVariable = (index: number, variable: InputVariable) => {
  const newList = [...inputVariables.value];
  newList[index] = variable;
  inputVariables.value = newList;
};

const deleteVariable = (index: number) => {
  const newList = [...inputVariables.value];
  newList.splice(index, 1);
  inputVariables.value = newList;
};

const addChildToVariable = (index: number) => {
  const newList = [...inputVariables.value];
  const variable = newList[index];
  const newChild: InputVariable = {
    id: generateId(),
    name: '',
    type: DataType.STRING,
    required: false,
  };
  if (!variable.children) {
    variable.children = [];
  }
  variable.children.push(newChild);
  inputVariables.value = newList;
};

watch(
  () => [props.lf, props.nodeId],
  () => {
    upstreamNodes.value = getUpstreamNodes();
  },
  { immediate: true, deep: true }
);
</script>

<template>
  <div class="input-field-selector">
    <div class="mb-4">
      <div class="flex items-center justify-between mb-1">
        <h3 class="text-sm font-medium">
          输入变量
        </h3>
        <Button
          variant="outline"
          size="sm"
          class="h-8"
          @click="addVariable"
        >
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
      class="space-y-3"
    >
      <InputNodeVariableItem
        v-for="(variable, index) in inputVariables"
        :key="variable.id"
        :variable="variable"
        :depth="0"
        :upstream-nodes="upstreamNodes"
        @update="(updated) => updateVariable(index, updated)"
        @delete="deleteVariable(index)"
        @add-child="addChildToVariable(index)"
      />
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
