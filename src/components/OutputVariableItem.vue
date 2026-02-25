<script setup lang="ts">
import type { InputVariable } from '@/types/model/node';
import { DataType } from '@/types/model/node';
import { ChevronDown, ChevronRight, Plus, X, Link, Unlink, GripVertical } from 'lucide-vue-next';
import { computed, ref } from 'vue';
import { cn } from '@/lib/utils';
import Input from './ui/input/Input.vue';
import Select from './ui/select/Select.vue';
import SelectContent from './ui/select/SelectContent.vue';
import SelectItem from './ui/select/SelectItem.vue';
import SelectTrigger from './ui/select/SelectTrigger.vue';
import SelectValue from './ui/select/SelectValue.vue';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { getTypeLabel, getTypeColor, TYPE_SELECT_OPTIONS } from '@/utils/dataTypeHelpers';
import { generateId } from '@/utils/typeUtils';
import type { UpstreamNode, CascaderOption } from '@/composables/useUpstreamNodes';
import { buildCascaderOptions } from '@/composables/useUpstreamNodes';

interface Props {
  variable: InputVariable;
  depth?: number;
  upstreamNodes: UpstreamNode[];
  showDragHandle?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  depth: 0,
  showDragHandle: true,
});

const emit = defineEmits<{
  (e: 'update', variable: InputVariable): void;
  (e: 'delete'): void;
  (e: 'addChild'): void;
}>();

const isObjectType = computed(() => props.variable.type === DataType.OBJECT);
const hasChildren = computed(() => props.variable.children && props.variable.children.length > 0);

const isOpen = ref(false);
const activePath = ref<string[]>([]);
const inputMode = ref<'cascade' | 'fixed'>('cascade');
const fixedInputValue = ref<string>('');
const isExpanded = ref(true);

const cascaderOptions = computed<CascaderOption[]>(() => {
  const fixedValueOption: CascaderOption = {
    value: '__fixed__',
    label: '固定值',
    dataType: DataType.ANY,
  };

  const nodeOptions = buildCascaderOptions(props.upstreamNodes);

  return [fixedValueOption, ...nodeOptions];
});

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
    return `固定: ${props.variable.fixedValue || ''}`;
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

  return '选择来源';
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

const toggleExpanded = () => {
  isExpanded.value = !isExpanded.value;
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

const addChildToSelf = () => {
  const newChild: InputVariable = {
    id: generateId('var'),
    name: '',
    type: DataType.STRING,
    required: false,
  };
  const newChildren = [...(props.variable.children || []), newChild];
  emit('update', {
    ...props.variable,
    children: newChildren,
  });
};

const addChild = () => {
  if (props.depth === 0) {
    emit('addChild');
  } else {
    addChildToSelf();
  }
};

const indentStyle = computed(() => ({
  paddingLeft: `${props.depth * 20}px`
}));
</script>

<template>
  <div class="variable-item">
    <div
      :style="indentStyle"
      class="flex items-center gap-1.5 py-1.5 border-b border-gray-100 hover:bg-gray-50/50 transition-colors group"
    >
      <div v-if="depth > 0" class="flex items-center">
        <div class="w-4 h-4 flex items-center justify-center text-gray-300">
          <span class="text-xs">└</span>
        </div>
      </div>

      <div v-if="showDragHandle && depth === 0" class="cursor-move opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
        <GripVertical class="w-3.5 h-3.5 text-gray-400" />
      </div>
      <div v-else-if="depth === 0" class="w-3.5"></div>

      <button
        v-if="isObjectType"
        type="button"
        class="p-0.5 rounded hover:bg-gray-200 transition-colors shrink-0"
        @click="toggleExpanded"
      >
        <ChevronDown v-if="isExpanded && hasChildren" class="w-3.5 h-3.5 text-gray-500" />
        <ChevronRight v-else class="w-3.5 h-3.5 text-gray-500" />
      </button>
      <div v-else class="w-4"></div>

      <Input
        :model-value="variable.name"
        placeholder="变量名称"
        class="h-7 text-xs flex-1 min-w-0"
        @input="updateName"
      />

      <Select :model-value="variable.type" @update:model-value="updateType">
        <SelectTrigger class="w-20 h-7 text-xs shrink-0">
          <SelectValue placeholder="类型" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem v-for="option in TYPE_SELECT_OPTIONS" :key="option.value" :value="option.value">
            {{ option.label }}
          </SelectItem>
        </SelectContent>
      </Select>

      <button
        type="button"
        :class="[
          'px-1.5 py-0.5 text-xs rounded transition-colors cursor-pointer shrink-0',
          variable.required
            ? 'bg-orange-100 text-orange-600 hover:bg-orange-200'
            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
        ]"
        @click="toggleRequired"
      >
        {{ variable.required ? '必填' : '可选' }}
      </button>

      <Popover v-model:open="isOpen">
        <PopoverTrigger as-child>
          <button
            type="button"
            :class="cn(
              'flex h-7 items-center gap-1 whitespace-nowrap rounded-md border px-2 text-xs shrink-0',
              'hover:bg-accent hover:text-accent-foreground',
              'focus:outline-none focus:ring-1 focus:ring-ring',
              hasValueSource ? 'border-purple-300 bg-purple-50/50 text-purple-700' : 'border-input bg-transparent text-muted-foreground'
            )"
          >
            <Link v-if="hasValueSource && !variable.isFixedValue" class="w-3 h-3" />
            <span class="truncate max-w-20">{{ valueSourceDisplay }}</span>
            <ChevronDown class="w-3 h-3 opacity-50" />
          </button>
        </PopoverTrigger>
        <PopoverContent class="w-64 p-0" align="start">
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
                <button
                  type="button"
                  class="px-2 py-1 text-xs bg-primary text-primary-foreground rounded hover:bg-primary/90"
                  @click="addFixedValue"
                >
                  <Plus class="w-4 h-4" />
                </button>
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

      <button
        v-if="hasValueSource"
        type="button"
        class="p-1 rounded hover:bg-purple-100 text-gray-400 hover:text-purple-500 transition-colors shrink-0"
        title="取消链接"
        @click="clearValueSource"
      >
        <Unlink class="w-3 h-3" />
      </button>

      <button
        v-if="isObjectType"
        type="button"
        class="p-1 rounded hover:bg-blue-100 text-gray-400 hover:text-blue-500 transition-colors shrink-0"
        title="添加子属性"
        @click="addChild"
      >
        <Plus class="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        class="p-1 rounded hover:bg-red-100 text-gray-400 hover:text-red-500 transition-colors shrink-0 opacity-0 group-hover:opacity-100"
        @click="emit('delete')"
      >
        <X class="w-3.5 h-3.5" />
      </button>
    </div>

    <template v-if="isObjectType && hasChildren && isExpanded">
      <OutputVariableItem
        v-for="(child, index) in variable.children"
        :key="child.id"
        :variable="child"
        :depth="depth + 1"
        :upstream-nodes="upstreamNodes"
        :show-drag-handle="false"
        @update="(updatedChild) => updateChild(index, updatedChild)"
        @delete="deleteChild(index)"
      />
    </template>
  </div>
</template>
