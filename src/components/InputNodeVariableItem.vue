<script setup lang="ts">
import type { InputVariable, OutputProperty } from '@/types/model/node';
import { DataType } from '@/types/model/node';
import { ChevronDown, ChevronRight, Plus, X, Link, Unlink } from 'lucide-vue-next';
import { computed, ref } from 'vue';
import { cn } from '@/lib/utils';
import Button from './ui/button/Button.vue';
import Input from './ui/input/Input.vue';
import Select from './ui/select/Select.vue';
import SelectContent from './ui/select/SelectContent.vue';
import SelectItem from './ui/select/SelectItem.vue';
import SelectTrigger from './ui/select/SelectTrigger.vue';
import SelectValue from './ui/select/SelectValue.vue';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface UpstreamNode {
  id: string;
  label: string;
  type: string;
  outputType: DataType;
  outputProperties?: OutputProperty[];
}

interface Props {
  variable: InputVariable;
  depth?: number;
  upstreamNodes: UpstreamNode[];
}

const props = withDefaults(defineProps<Props>(), {
  depth: 0,
});

const emit = defineEmits<{
  (e: 'update', variable: InputVariable): void;
  (e: 'delete'): void;
  (e: 'addChild'): void;
}>();

const typeOptions = [
  { value: DataType.STRING, label: 'String' },
  { value: DataType.NUMBER, label: 'Number' },
  { value: DataType.ARRAY, label: 'Array' },
  { value: DataType.OBJECT, label: 'Object' },
  { value: DataType.FILE, label: 'File' },
];

const isObjectType = computed(() => props.variable.type === DataType.OBJECT);
const hasChildren = computed(() => props.variable.children && props.variable.children.length > 0);
const isRootLevel = computed(() => props.depth === 0);

const isOpen = ref(false);
const activePath = ref<string[]>([]);
const inputMode = ref<'cascade' | 'fixed'>('cascade');
const fixedInputValue = ref<string>('');

interface CascaderOption {
  value: string;
  label: string;
  dataType?: DataType;
  children?: CascaderOption[];
}

const cascaderOptions = computed<CascaderOption[]>(() => {
  const fixedValueOption: CascaderOption = {
    value: '__fixed__',
    label: '固定值',
    dataType: DataType.ANY,
  };

  const nodeOptions: CascaderOption[] = props.upstreamNodes.map((node) => ({
    value: node.id,
    label: node.label,
    dataType: node.outputType,
    children: buildPropertyOptions(node),
  }));

  return [fixedValueOption, ...nodeOptions];
});

const buildPropertyOptions = (node: UpstreamNode): CascaderOption[] => {
  const options: CascaderOption[] = [
    {
      value: '',
      label: '整个节点输出',
      dataType: node.outputType,
    },
  ];

  if (node.outputType === DataType.OBJECT && node.outputProperties && node.outputProperties.length > 0) {
    const propertyOptions = buildNestedOptions(node.outputProperties);
    options.push(...propertyOptions);
  }

  return options;
};

const buildNestedOptions = (properties: OutputProperty[], parentPath: string = ''): CascaderOption[] => {
  const options: CascaderOption[] = [];

  for (const property of properties) {
    const fullPath = parentPath ? `${parentPath}.${property.name}` : property.name;
    const option: CascaderOption = {
      value: fullPath,
      label: property.name,
      dataType: property.type,
    };

    if (property.type === DataType.OBJECT && property.children && property.children.length > 0) {
      option.children = buildNestedOptions(property.children, fullPath);
    }

    options.push(option);
  }

  return options;
};

const currentLevelOptions = computed<CascaderOption[]>(() => {
  if (activePath.value.length === 0) {
    return cascaderOptions.value;
  }

  let currentOptions = cascaderOptions.value;
  for (const pathValue of activePath.value) {
    const found = currentOptions.find((opt) => opt.value === pathValue);
    if (found && found.children) {
      currentOptions = found.children;
    } else {
      return [];
    }
  }

  return currentOptions;
});

const valueSourceDisplay = computed<string>(() => {
  if (props.variable.isFixedValue) {
    return `固定值: ${props.variable.fixedValue || ''}`;
  }

  if (props.variable.sourceNodeId) {
    const node = props.upstreamNodes.find((n) => n.id === props.variable.sourceNodeId);
    if (node) {
      if (props.variable.sourceFieldPath) {
        return `${node.label}.${props.variable.sourceFieldPath}`;
      }
      return node.label;
    }
  }

  return '选择值来源...';
});

const hasValueSource = computed(() => {
  return props.variable.isFixedValue || props.variable.sourceNodeId;
});

const updateName = (event: Event) => {
  const target = event.target as HTMLInputElement;
  emit('update', {
    ...props.variable,
    name: target.value,
  });
};

const updateType = (value: unknown) => {
  if (typeof value !== 'string') return;
  const newType = value as DataType;
  const updatedVariable: InputVariable = {
    ...props.variable,
    type: newType,
  };
  if (newType === DataType.OBJECT && !props.variable.children) {
    updatedVariable.children = [];
  }
  if (newType !== DataType.OBJECT) {
    delete updatedVariable.children;
  }
  emit('update', updatedVariable);
};

const toggleRequired = () => {
  emit('update', {
    ...props.variable,
    required: !props.variable.required,
  });
};

const handleOptionClick = (option: CascaderOption) => {
  if (option.value === '__fixed__') {
    inputMode.value = 'fixed';
    activePath.value = ['__fixed__'];
    return;
  }

  if (option.children && option.children.length > 0) {
    activePath.value = [...activePath.value, option.value];
  } else {
    selectOption(option);
  }
};

const selectOption = (option: CascaderOption) => {
  const nodeId = activePath.value[0] || option.value;
  const fieldPath = activePath.value.length > 1 ? activePath.value[1] : option.value;

  emit('update', {
    ...props.variable,
    sourceNodeId: nodeId,
    sourceFieldPath: fieldPath,
    isFixedValue: false,
    fixedValue: undefined,
  });

  isOpen.value = false;
  resetState();
};

const addFixedValue = () => {
  if (!fixedInputValue.value.trim()) return;

  emit('update', {
    ...props.variable,
    sourceNodeId: undefined,
    sourceFieldPath: undefined,
    isFixedValue: true,
    fixedValue: fixedInputValue.value.trim(),
  });

  fixedInputValue.value = '';
  isOpen.value = false;
  resetState();
};

const clearValueSource = () => {
  emit('update', {
    ...props.variable,
    sourceNodeId: undefined,
    sourceFieldPath: undefined,
    isFixedValue: false,
    fixedValue: undefined,
  });
};

const resetState = () => {
  activePath.value = [];
  inputMode.value = 'cascade';
};

const goBack = () => {
  if (inputMode.value === 'fixed') {
    inputMode.value = 'cascade';
    activePath.value = [];
    return;
  }

  if (activePath.value.length > 0) {
    activePath.value = activePath.value.slice(0, -1);
  }
};

const getTypeLabel = (type?: DataType): string => {
  if (!type) return 'Any';
  const labels: Record<DataType, string> = {
    [DataType.STRING]: 'String',
    [DataType.NUMBER]: 'Number',
    [DataType.BOOLEAN]: 'Boolean',
    [DataType.OBJECT]: 'Object',
    [DataType.ARRAY]: 'Array',
    [DataType.FILE]: 'File',
    [DataType.NULL]: 'Null',
    [DataType.UNDEFINED]: 'Undefined',
    [DataType.ANY]: 'Any',
  };
  return labels[type] || type;
};

const getTypeColor = (type?: DataType): string => {
  if (!type) return 'bg-gray-100 text-gray-700';
  const colors: Record<DataType, string> = {
    [DataType.STRING]: 'bg-green-100 text-green-700',
    [DataType.NUMBER]: 'bg-blue-100 text-blue-700',
    [DataType.BOOLEAN]: 'bg-purple-100 text-purple-700',
    [DataType.OBJECT]: 'bg-orange-100 text-orange-700',
    [DataType.ARRAY]: 'bg-cyan-100 text-cyan-700',
    [DataType.FILE]: 'bg-pink-100 text-pink-700',
    [DataType.NULL]: 'bg-gray-100 text-gray-700',
    [DataType.UNDEFINED]: 'bg-gray-100 text-gray-700',
    [DataType.ANY]: 'bg-gray-100 text-gray-700',
  };
  return colors[type] || colors[DataType.ANY];
};

const updateChild = (index: number, child: InputVariable) => {
  const newChildren = [...(props.variable.children || [])];
  newChildren[index] = child;
  emit('update', {
    ...props.variable,
    children: newChildren,
  });
};

const deleteChild = (index: number) => {
  const newChildren = [...(props.variable.children || [])];
  newChildren.splice(index, 1);
  emit('update', {
    ...props.variable,
    children: newChildren,
  });
};

const addChild = () => {
  emit('addChild');
};
</script>

<template>
  <div class="variable-item">
    <div
      :class="[
        'bg-white border rounded-lg p-3 shadow-sm transition-all',
        isRootLevel ? '' : 'ml-4 pl-3 border-l-2 border-blue-200 bg-gray-50/50'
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
        <Select
          :model-value="variable.type"
          @update:model-value="updateType"
        >
          <SelectTrigger class="flex-1 h-8 text-sm">
            <SelectValue placeholder="类型" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem
              v-for="option in typeOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </SelectItem>
          </SelectContent>
        </Select>

        <button
          type="button"
          :class="[
            'px-2 py-0.5 text-xs rounded-full transition-colors cursor-pointer shrink-0',
            variable.required
              ? 'bg-orange-100 text-orange-600 hover:bg-orange-200'
              : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
          ]"
          @click="toggleRequired"
        >
          {{ variable.required ? '必填' : '可选' }}
        </button>
      </div>

      <div class="mt-2">
        <Popover v-model:open="isOpen">
          <PopoverTrigger as-child>
            <button
              type="button"
              :class="cn(
                'flex h-8 w-full items-center justify-between whitespace-nowrap rounded-md border px-3 py-1.5 text-xs shadow-sm',
                'hover:bg-accent hover:text-accent-foreground',
                'focus:outline-none focus:ring-1 focus:ring-ring',
                hasValueSource ? 'border-blue-300 bg-blue-50/50 text-blue-700' : 'border-input bg-transparent text-muted-foreground'
              )"
            >
              <span class="truncate flex items-center gap-1">
                <Link v-if="hasValueSource && !variable.isFixedValue" class="w-3 h-3" />
                <span>{{ valueSourceDisplay }}</span>
              </span>
              <div class="flex items-center gap-1 shrink-0">
                <button
                  v-if="hasValueSource"
                  type="button"
                  class="hover:bg-blue-100 rounded p-0.5"
                  title="取消链接"
                  @click.stop="clearValueSource"
                >
                  <Unlink class="w-3 h-3" />
                </button>
                <ChevronDown class="w-3 h-3 opacity-50" />
              </div>
            </button>
          </PopoverTrigger>
          <PopoverContent class="w-72 p-0" align="start">
            <div class="p-2">
              <div
                v-if="activePath.length > 0 || inputMode === 'fixed'"
                class="flex items-center gap-1 px-2 py-1.5 text-sm text-muted-foreground border-b mb-2 cursor-pointer hover:bg-accent rounded"
                @click="goBack"
              >
                <ChevronRight class="w-4 h-4 rotate-180" />
                <span>返回上一级</span>
              </div>

              <div v-if="inputMode === 'fixed'" class="p-2">
                <div class="text-sm font-medium mb-2">输入固定值</div>
                <div class="flex gap-2">
                  <Input
                    v-model="fixedInputValue"
                    placeholder="输入固定值..."
                    class="flex-1 h-8 text-sm"
                    @keydown.enter="addFixedValue"
                  />
                  <Button size="sm" class="h-8" @click="addFixedValue">
                    <Plus class="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div v-else class="max-h-48 overflow-y-auto">
                <div
                  v-for="option in currentLevelOptions"
                  :key="option.value"
                  :class="cn(
                    'flex items-center justify-between px-2 py-1.5 text-sm rounded cursor-pointer',
                    'hover:bg-accent hover:text-accent-foreground'
                  )"
                  @click="handleOptionClick(option)"
                >
                  <div class="flex items-center gap-2 flex-1 min-w-0">
                    <span class="truncate">{{ option.label }}</span>
                    <span
                      v-if="option.dataType"
                      :class="cn('text-xs px-1.5 py-0.5 rounded shrink-0', getTypeColor(option.dataType))"
                    >
                      {{ getTypeLabel(option.dataType) }}
                    </span>
                  </div>
                  <ChevronRight
                    v-if="option.children && option.children.length > 0"
                    class="w-4 h-4 opacity-50 shrink-0"
                  />
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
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

        <div
          v-if="hasChildren"
          class="space-y-2 mt-2"
        >
          <InputNodeVariableItem
            v-for="(child, index) in variable.children"
            :key="child.id"
            :variable="child"
            :depth="depth + 1"
            :upstream-nodes="upstreamNodes"
            @update="(updatedChild) => updateChild(index, updatedChild)"
            @delete="deleteChild(index)"
            @add-child="() => {
              const newChild: InputVariable = {
                id: `var_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
                name: '',
                type: DataType.STRING,
                required: false,
              };
              const newChildren = [...(variable.children || []), newChild];
              emit('update', { ...variable, children: newChildren });
            }"
          />
        </div>
      </template>
    </div>
  </div>
</template>
