<script setup lang="ts">
import type { FieldMapping, OutputProperty, InputVariable } from '@/types/model/node';
import { DataType } from '@/types/model/node';
import { ChevronDown, ChevronRight, FileInput, Square, SquareCheck } from 'lucide-vue-next';
import { computed, ref, watch } from 'vue';

/**
 * 输入字段选择器组件
 * 用于从上游节点选择输出字段作为输入来源
 */

interface Props {
  lf: any;
  nodeId: string;
  modelValue: FieldMapping[];
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: FieldMapping[]): void;
}>();

interface UpstreamNode {
  id: string;
  label: string;
  type: string;
  outputType: DataType;
  outputProperties?: OutputProperty[];
}

interface ExpandedState {
  nodes: Set<string>;
  properties: Set<string>;
}

const expandedState = ref<ExpandedState>({
  nodes: new Set(),
  properties: new Set(),
});

const upstreamNodes = ref<UpstreamNode[]>([]);

const selectedMappings = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

const getUpstreamNodes = (): UpstreamNode[] => {
  if (!props.lf || !props.nodeId) return [];

  const graphData = props.lf.getGraphData() as any;
  const edges = graphData.edges || [];
  const nodes = graphData.nodes || [];

  const upstreamNodeIds = edges
    .filter((edge: any) => edge.targetNodeId === props.nodeId)
    .map((edge: any) => edge.sourceNodeId);

  return nodes
    .filter((node: any) => upstreamNodeIds.includes(node.id))
    .map((node: any) => {
      const label = typeof node.text === 'string' ? node.text : node.text?.value || node.type;
      const properties = node.properties || {};
      const nodeType = node.type;
      const isStartNode = nodeType === 'start-node';

      let outputType = properties.outputDataType || DataType.ANY;
      let outputProperties = properties.outputProperties || properties.outputDataConfig?.properties;

      if (isStartNode) {
        const inputVariables = properties.inputVariables || [];
        if (inputVariables.length > 0) {
          outputType = DataType.OBJECT;
          outputProperties = convertInputVariablesToOutputProperties(inputVariables);
        }
      }

      return {
        id: node.id,
        label,
        type: nodeType,
        outputType,
        outputProperties,
      };
    });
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

const isNodeExpanded = (nodeId: string): boolean => {
  return expandedState.value.nodes.has(nodeId);
};

const isPropertyExpanded = (propertyId: string): boolean => {
  return expandedState.value.properties.has(propertyId);
};

const toggleNodeExpand = (nodeId: string) => {
  if (expandedState.value.nodes.has(nodeId)) {
    expandedState.value.nodes.delete(nodeId);
  } else {
    expandedState.value.nodes.add(nodeId);
  }
};

const togglePropertyExpand = (propertyId: string) => {
  if (expandedState.value.properties.has(propertyId)) {
    expandedState.value.properties.delete(propertyId);
  } else {
    expandedState.value.properties.add(propertyId);
  }
};

const generateId = (): string => {
  return `mapping_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
};

const isFieldSelected = (nodeId: string, fieldPath: string): boolean => {
  return selectedMappings.value.some(
    (m) => m.sourceNodeId === nodeId && m.sourceFieldPath === fieldPath
  );
};

const isTypeCompatible = (sourceType: DataType, targetType: DataType): boolean => {
  if (sourceType === DataType.ANY || targetType === DataType.ANY) return true;
  return sourceType === targetType;
};

const selectField = (node: UpstreamNode, fieldPath: string, fieldType: DataType) => {
  const existingIndex = selectedMappings.value.findIndex(
    (m) => m.sourceNodeId === node.id && m.sourceFieldPath === fieldPath
  );

  if (existingIndex >= 0) {
    const newMappings = [...selectedMappings.value];
    newMappings.splice(existingIndex, 1);
    selectedMappings.value = newMappings;
  } else {
    const newMapping: FieldMapping = {
      id: generateId(),
      targetField: '',
      targetType: DataType.ANY,
      sourceNodeId: node.id,
      sourceFieldPath: fieldPath,
      sourceType: fieldType,
      typeMatch: true,
    };
    selectedMappings.value = [...selectedMappings.value, newMapping];
  }
};

const selectEntireNode = (node: UpstreamNode) => {
  const fieldPath = '';
  const existingIndex = selectedMappings.value.findIndex(
    (m) => m.sourceNodeId === node.id && m.sourceFieldPath === fieldPath
  );

  if (existingIndex >= 0) {
    const newMappings = [...selectedMappings.value];
    newMappings.splice(existingIndex, 1);
    selectedMappings.value = newMappings;
  } else {
    const newMapping: FieldMapping = {
      id: generateId(),
      targetField: '',
      targetType: DataType.ANY,
      sourceNodeId: node.id,
      sourceFieldPath: fieldPath,
      sourceType: node.outputType,
      typeMatch: true,
    };
    selectedMappings.value = [...selectedMappings.value, newMapping];
  }
};

const hasProperties = (node: UpstreamNode): boolean => {
  return node.outputType === DataType.OBJECT && 
         !!node.outputProperties && 
         node.outputProperties.length > 0;
};

const renderPropertyItem = (
  property: OutputProperty,
  node: UpstreamNode,
  parentPath: string = '',
  depth: number = 0
) => {
  const fullPath = parentPath ? `${parentPath}.${property.name}` : property.name;
  const isSelected = isFieldSelected(node.id, fullPath);
  const hasChildren = property.type === DataType.OBJECT && 
                      property.children && 
                      property.children.length > 0;
  const isExpanded = isPropertyExpanded(property.id);
  const indentStyle = `padding-left: ${depth * 16 + 8}px`;

  return {
    property,
    fullPath,
    isSelected,
    hasChildren,
    isExpanded,
    indentStyle,
    nodeId: node.id,
    node,
  };
};

const getAllPropertyItems = (node: UpstreamNode): any[] => {
  if (!hasProperties(node)) return [];

  const items: any[] = [];

  const traverseProperties = (properties: OutputProperty[], parentPath: string = '', depth: number = 0) => {
    for (const property of properties) {
      const item = renderPropertyItem(property, node, parentPath, depth);
      items.push(item);

      if (item.hasChildren && item.isExpanded && property.children) {
        traverseProperties(property.children, item.fullPath, depth + 1);
      }
    }
  };

  traverseProperties(node.outputProperties!);
  return items;
};

watch(
  () => [props.lf, props.nodeId],
  () => {
    upstreamNodes.value = getUpstreamNodes();
  },
  { immediate: true, deep: true }
);

const getTypeLabel = (type: DataType): string => {
  const labels: Record<DataType, string> = {
    [DataType.STRING]: 'String',
    [DataType.NUMBER]: 'Number',
    [DataType.BOOLEAN]: 'Boolean',
    [DataType.OBJECT]: 'Object',
    [DataType.ARRAY]: 'Array',
    [DataType.FILE]: 'File',
    [DataType.ANY]: 'Any',
  };
  return labels[type] || type;
};

const getTypeColor = (type: DataType): string => {
  const colors: Record<DataType, string> = {
    [DataType.STRING]: 'bg-green-100 text-green-700',
    [DataType.NUMBER]: 'bg-blue-100 text-blue-700',
    [DataType.BOOLEAN]: 'bg-purple-100 text-purple-700',
    [DataType.OBJECT]: 'bg-orange-100 text-orange-700',
    [DataType.ARRAY]: 'bg-cyan-100 text-cyan-700',
    [DataType.FILE]: 'bg-pink-100 text-pink-700',
    [DataType.ANY]: 'bg-gray-100 text-gray-700',
  };
  return colors[type] || colors[DataType.ANY];
};
</script>

<template>
  <div class="input-field-selector">
    <div class="mb-4">
      <h3 class="text-sm font-medium mb-1">
        输入字段选择
      </h3>
      <p class="text-xs text-muted-foreground">
        从上游节点选择输出字段作为当前节点的输入来源
      </p>
    </div>

    <div
      v-if="upstreamNodes.length > 0"
      class="space-y-2"
    >
      <div
        v-for="node in upstreamNodes"
        :key="node.id"
        class="border rounded-lg overflow-hidden"
      >
        <div
          :class="[
            'flex items-center gap-2 p-3 cursor-pointer transition-colors',
            'hover:bg-gray-50',
            isNodeExpanded(node.id) ? 'bg-gray-50' : 'bg-white'
          ]"
          @click="toggleNodeExpand(node.id)"
        >
          <component
            :is="isNodeExpanded(node.id) ? ChevronDown : ChevronRight"
            class="w-4 h-4 text-muted-foreground shrink-0"
          />
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2">
              <span class="text-sm font-medium truncate">{{ node.label }}</span>
              <span class="text-xs text-muted-foreground">({{ node.type }})</span>
            </div>
          </div>
          <span
            :class="[
              'text-xs px-1.5 py-0.5 rounded shrink-0',
              getTypeColor(node.outputType)
            ]"
          >
            {{ getTypeLabel(node.outputType) }}
          </span>
        </div>

        <div
          v-if="isNodeExpanded(node.id)"
          class="border-t bg-white"
        >
          <div
            :class="[
              'flex items-center gap-2 px-3 py-2 cursor-pointer transition-colors',
              'hover:bg-blue-50',
              isFieldSelected(node.id, '') ? 'bg-blue-50' : ''
            ]"
            @click.stop="selectEntireNode(node)"
          >
            <component
              :is="isFieldSelected(node.id, '') ? SquareCheck : Square"
              :class="[
                'w-4 h-4 shrink-0',
                isFieldSelected(node.id, '') ? 'text-blue-500' : 'text-muted-foreground'
              ]"
            />
            <span class="text-sm text-muted-foreground">整个节点输出</span>
            <span
              :class="[
                'text-xs px-1.5 py-0.5 rounded ml-auto',
                getTypeColor(node.outputType)
              ]"
            >
              {{ getTypeLabel(node.outputType) }}
            </span>
          </div>

          <template v-if="hasProperties(node)">
            <div class="border-t" />
            <div
              v-for="item in getAllPropertyItems(node)"
              :key="`${node.id}-${item.fullPath}`"
            >
              <div
                :class="[
                  'flex items-center gap-2 py-2 cursor-pointer transition-colors',
                  'hover:bg-blue-50',
                  item.isSelected ? 'bg-blue-50' : ''
                ]"
                :style="item.indentStyle"
                @click.stop="selectField(node, item.fullPath, item.property.type)"
              >
                <component
                  v-if="item.hasChildren"
                  :is="item.isExpanded ? ChevronDown : ChevronRight"
                  class="w-3.5 h-3.5 text-muted-foreground shrink-0"
                  @click.stop="togglePropertyExpand(item.property.id)"
                />
                <div
                  v-else
                  class="w-3.5 h-3.5 shrink-0"
                />
                <component
                  :is="item.isSelected ? SquareCheck : Square"
                  :class="[
                    'w-4 h-4 shrink-0',
                    item.isSelected ? 'text-blue-500' : 'text-muted-foreground'
                  ]"
                />
                <span class="text-sm">{{ item.property.name }}</span>
                <span
                  v-if="item.property.required"
                  class="text-xs text-orange-500"
                >
                  *
                </span>
                <span
                  :class="[
                    'text-xs px-1.5 py-0.5 rounded ml-auto',
                    getTypeColor(item.property.type)
                  ]"
                >
                  {{ getTypeLabel(item.property.type) }}
                </span>
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>

    <div
      v-else
      class="flex flex-col items-center justify-center py-10 border rounded-lg border-dashed bg-gray-50/50"
    >
      <FileInput class="w-10 h-10 text-muted-foreground/50 mb-3" />
      <p class="text-sm text-muted-foreground mb-1">
        暂无上游节点
      </p>
      <p class="text-xs text-muted-foreground/70">
        请先连接上游节点
      </p>
    </div>

    <div
      v-if="selectedMappings.length > 0"
      class="mt-4 pt-4 border-t"
    >
      <div class="flex items-center justify-between mb-2">
        <span class="text-xs text-muted-foreground">已选择 {{ selectedMappings.length }} 个字段</span>
        <button
          type="button"
          class="text-xs text-blue-500 hover:text-blue-600"
          @click="selectedMappings = []"
        >
          清空选择
        </button>
      </div>
      <div class="flex flex-wrap gap-1.5">
        <div
          v-for="mapping in selectedMappings"
          :key="mapping.id"
          class="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full"
        >
          <span class="font-medium">
            {{ upstreamNodes.find(n => n.id === mapping.sourceNodeId)?.label || '未知节点' }}
          </span>
          <span v-if="mapping.sourceFieldPath" class="text-blue-500">
            .{{ mapping.sourceFieldPath }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
