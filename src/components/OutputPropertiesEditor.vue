<script setup lang="ts">
import { ref, watch } from 'vue';
import type { OutputProperty } from '@/types/model/node';
import { DataType } from '@/types/model/node';
import { FileOutput, Plus, GripVertical } from 'lucide-vue-next';
import Button from './ui/button/Button.vue';
import OutputPropertyItem from './OutputPropertyItem.vue';
import draggable from 'vuedraggable';

/**
 * 输出属性编辑器组件
 * 用于管理对象输出属性列表
 */

interface Props {
  /** 属性列表数据 */
  modelValue: OutputProperty[];
}

const props = defineProps<Props>();

const emit = defineEmits<{
  /** 更新属性列表 */
  (e: 'update:modelValue', value: OutputProperty[]): void;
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
  return `prop_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
};

/**
 * 添加新属性
 */
const addProperty = () => {
  const newProperty: OutputProperty = {
    id: generateId(),
    name: '',
    type: DataType.STRING,
    required: false,
  };
  localModelValue.value = [...localModelValue.value, newProperty];
};

/**
 * 更新属性
 */
const updateProperty = (index: number, property: OutputProperty) => {
  const newList = [...localModelValue.value];
  newList[index] = property;
  localModelValue.value = newList;
};

/**
 * 删除属性
 */
const deleteProperty = (index: number) => {
  const newList = [...localModelValue.value];
  newList.splice(index, 1);
  localModelValue.value = newList;
};

/**
 * 为 Object 类型属性添加子属性
 */
const addChildToProperty = (index: number) => {
  const newList = [...localModelValue.value];
  const property = newList[index];
  const newChild: OutputProperty = {
    id: generateId(),
    name: '',
    type: DataType.STRING,
    required: false,
  };
  if (!property.children) {
    property.children = [];
  }
  property.children.push(newChild);
  localModelValue.value = newList;
};
</script>

<template>
  <div class="output-properties-editor">
    <!-- 标题区域 -->
    <div class="mb-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-1">
        <h3 class="text-sm font-medium">
          输出属性
        </h3>
        <Button
          variant="outline"
          size="sm"
          class="h-8 w-full sm:w-auto"
          @click="addProperty"
        >
          <Plus class="w-4 h-4 mr-1" />
          添加属性
        </Button>
      </div>
      <p class="text-xs text-muted-foreground">
        定义对象输出类型的属性结构，支持嵌套对象
      </p>
    </div>

    <!-- 属性列表 -->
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
            <OutputPropertyItem
              :key="element.id"
              :property="element"
              :depth="0"
              @update="(updated) => updateProperty(index, updated)"
              @delete="deleteProperty(index)"
              @add-child="addChildToProperty(index)"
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
      <FileOutput class="w-10 h-10 text-muted-foreground/50 mb-3" />
      <p class="text-sm text-muted-foreground mb-1">
        暂无输出属性
      </p>
      <p class="text-xs text-muted-foreground/70">
        点击上方按钮添加属性
      </p>
    </div>
  </div>
</template>
