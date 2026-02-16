<script setup lang="ts">
import { ref, watch } from 'vue';
import type { InputVariable } from '@/types/model/node';
import { DataType } from '@/types/model/node';
import { FileInput, Plus, GripVertical } from 'lucide-vue-next';
import Button from './ui/button/Button.vue';
import InputVariableItem from './InputVariableItem.vue';
import draggable from 'vuedraggable';

/**
 * 输入变量编辑器组件
 * 用于管理输入变量列表
 */

interface Props {
  /** 变量列表数据 */
  modelValue: InputVariable[];
}

const props = defineProps<Props>();

const emit = defineEmits<{
  /** 更新变量列表 */
  (e: 'update:modelValue', value: InputVariable[]): void;
}>();

// 使用本地ref存储modelValue的副本
const localModelValue = ref([...props.modelValue]);

// 监听props变化，更新本地副本
watch(
  () => props.modelValue,
  (newValue) => {
    if (JSON.stringify(newValue) !== JSON.stringify(localModelValue.value)) {
      localModelValue.value = [...newValue];
    }
  },
  { deep: true }
);

// 监听本地副本变化，emit事件
watch(
  localModelValue,
  (newValue) => {
    if (JSON.stringify(newValue) !== JSON.stringify(props.modelValue)) {
      emit('update:modelValue', [...newValue]);
    }
  },
  { deep: true }
);

/**
 * 生成唯一 ID
 */
const generateId = (): string => {
  return `var_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
};

/**
 * 添加新变量
 */
const addVariable = () => {
  const newVariable: InputVariable = {
    id: generateId(),
    name: '',
    type: DataType.STRING,
    required: false,
  };
  localModelValue.value = [...localModelValue.value, newVariable];
};

/**
 * 更新变量
 */
const updateVariable = (index: number, variable: InputVariable) => {
  const newList = [...localModelValue.value];
  newList[index] = variable;
  localModelValue.value = newList;
};

/**
 * 删除变量
 */
const deleteVariable = (index: number) => {
  const newList = [...localModelValue.value];
  newList.splice(index, 1);
  localModelValue.value = newList;
};

/**
 * 为 Object 类型变量添加子属性
 */
const addChildToVariable = (index: number) => {
  const newList = [...localModelValue.value];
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
  localModelValue.value = newList;
};
</script>

<template>
  <div class="input-variables-editor">
    <!-- 标题区域 -->
    <div class="mb-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-1">
        <h3 class="text-sm font-medium">
          输入变量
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
        定义节点的输入参数，支持基本类型和嵌套对象结构
      </p>
    </div>

    <!-- 变量列表 -->
    <div
      v-if="localModelValue.length > 0"
    >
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

    <!-- 空状态 -->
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
