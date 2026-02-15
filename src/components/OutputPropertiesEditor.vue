<script setup lang="ts">
import type { OutputProperty } from '@/types/model/node';
import { DataType } from '@/types/model/node';
import { FileOutput, Plus } from 'lucide-vue-next';
import Button from './ui/button/Button.vue';
import OutputPropertyItem from './OutputPropertyItem.vue';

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
  emit('update:modelValue', [...props.modelValue, newProperty]);
};

/**
 * 更新属性
 */
const updateProperty = (index: number, property: OutputProperty) => {
  const newList = [...props.modelValue];
  newList[index] = property;
  emit('update:modelValue', newList);
};

/**
 * 删除属性
 */
const deleteProperty = (index: number) => {
  const newList = [...props.modelValue];
  newList.splice(index, 1);
  emit('update:modelValue', newList);
};

/**
 * 为 Object 类型属性添加子属性
 */
const addChildToProperty = (index: number) => {
  const newList = [...props.modelValue];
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
  emit('update:modelValue', newList);
};
</script>

<template>
  <div class="output-properties-editor">
    <!-- 标题区域 -->
    <div class="mb-4">
      <div class="flex items-center justify-between mb-1">
        <h3 class="text-sm font-medium">
          输出属性
        </h3>
        <Button
          variant="outline"
          size="sm"
          class="h-8"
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
      v-if="modelValue.length > 0"
      class="space-y-3"
    >
      <OutputPropertyItem
        v-for="(property, index) in modelValue"
        :key="property.id"
        :property="property"
        :depth="0"
        @update="(updated) => updateProperty(index, updated)"
        @delete="deleteProperty(index)"
        @add-child="addChildToProperty(index)"
      />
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
