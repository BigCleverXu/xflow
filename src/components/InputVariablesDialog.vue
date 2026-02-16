<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import type { InputVariable } from '@/types/model/node';
import { DataType } from '@/types/model/node';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { MonacoEditor } from '@/components/ui/monaco-editor';

/**
 * 输入变量填写弹窗组件
 * 用于在工作流执行前让用户填写变量值
 */

interface Props {
  /** 控制弹窗显示 */
  open: boolean;
  /** 输入变量列表 */
  variables: InputVariable[];
}

const props = defineProps<Props>();

const emit = defineEmits<{
  /** 更新弹窗显示状态 */
  (e: 'update:open', value: boolean): void;
  /** 用户确认，传递填写后的变量列表 */
  (e: 'confirm', variables: InputVariable[]): void;
  /** 用户取消 */
  (e: 'cancel'): void;
}>();

// 本地变量列表副本（用于编辑）
const localVariables = ref<InputVariable[]>([]);

// JSON 解析错误信息
const jsonErrors = ref<Record<string, string>>({});

// 监听 props.variables 变化，更新本地副本
watch(
  () => props.variables,
  (newVariables) => {
    // 深拷贝变量列表，始终清空 value（每次打开弹窗时输入值都为空）
    localVariables.value = newVariables.map((v) => ({
      ...v,
      value: '',
      children: v.children?.map((c) => ({
        ...c,
        value: '',
      })),
    }));
    // 清空错误信息
    jsonErrors.value = {};
  },
  { immediate: true, deep: true }
);

/**
 * 获取数据类型的显示标签
 */
const getTypeLabel = (type: DataType): string => {
  const labels: Record<DataType, string> = {
    [DataType.STRING]: '字符串',
    [DataType.NUMBER]: '数字',
    [DataType.BOOLEAN]: '布尔值',
    [DataType.OBJECT]: '对象',
    [DataType.ARRAY]: '数组',
    [DataType.FILE]: '文件',
    [DataType.NULL]: '空值',
    [DataType.UNDEFINED]: '未定义',
    [DataType.ANY]: '任意',
  };
  return labels[type] || type;
};

/**
 * 获取数据类型的标签样式
 */
const getTypeStyle = (type: DataType): string => {
  const styles: Record<DataType, string> = {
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
  return styles[type] || 'bg-gray-100 text-gray-700';
};

/**
 * 验证变量值是否有效
 */
const isVariableValid = (variable: InputVariable): boolean => {
  // 非必填变量始终有效
  if (!variable.required) {
    return true;
  }

  const value = variable.value;

  // 检查值是否为空
  if (value === undefined || value === null || value === '') {
    return false;
  }

  // 对于 Object 和 Array 类型，检查 JSON 解析是否成功
  if (variable.type === DataType.OBJECT || variable.type === DataType.ARRAY) {
    if (jsonErrors.value[variable.id]) {
      return false;
    }
  }

  return true;
};

/**
 * 验证所有变量是否有效
 */
const isValid = computed(() => {
  // 检查所有必填变量是否有值
  for (const variable of localVariables.value) {
    if (!isVariableValid(variable)) {
      return false;
    }
    // 检查子属性
    if (variable.children) {
      for (const child of variable.children) {
        if (!isVariableValid(child)) {
          return false;
        }
      }
    }
  }
  return true;
});

/**
 * 处理变量值变更
 */
const handleValueChange = (variable: InputVariable, value: any) => {
  variable.value = value;

  // 对于 Object 和 Array 类型，验证 JSON 格式
  if (variable.type === DataType.OBJECT || variable.type === DataType.ARRAY) {
    if (value && value.trim() !== '') {
      try {
        JSON.parse(value);
        delete jsonErrors.value[variable.id];
      } catch {
        jsonErrors.value[variable.id] = 'JSON 格式无效';
      }
    } else {
      delete jsonErrors.value[variable.id];
    }
  }
};

/**
 * 处理确认操作
 */
const handleConfirm = () => {
  if (!isValid.value) {
    return;
  }

  // 处理 Object 和 Array 类型的值
  const processedVariables = localVariables.value.map((v) => {
    let processedValue = v.value;

    // 尝试解析 JSON
    if (
      (v.type === DataType.OBJECT || v.type === DataType.ARRAY) &&
      typeof v.value === 'string' &&
      v.value.trim() !== ''
    ) {
      try {
        processedValue = JSON.parse(v.value);
      } catch {
        // 解析失败，保持原值
      }
    }

    // 处理 Number 类型
    if (v.type === DataType.NUMBER && typeof v.value === 'string') {
      const num = Number(v.value);
      if (!isNaN(num)) {
        processedValue = num;
      }
    }

    return {
      ...v,
      value: processedValue,
    };
  });

  emit('confirm', processedVariables);

  // 清空所有输入值
  localVariables.value = localVariables.value.map((v) => ({
    ...v,
    value: '',
    children: v.children?.map((c) => ({
      ...c,
      value: '',
    })),
  }));
  jsonErrors.value = {};

  emit('update:open', false);
};

/**
 * 处理取消操作
 */
const handleCancel = () => {
  emit('cancel');
  emit('update:open', false);
};

/**
 * 处理弹窗打开状态变更
 */
const handleOpenChange = (isOpen: boolean) => {
  emit('update:open', isOpen);
  if (!isOpen) {
    emit('cancel');
  }
};

/**
 * 获取输入占位符
 */
const getPlaceholder = (type: DataType): string => {
  const placeholders: Record<DataType, string> = {
    [DataType.STRING]: '请输入字符串',
    [DataType.NUMBER]: '请输入数字',
    [DataType.BOOLEAN]: '请输入 true 或 false',
    [DataType.OBJECT]: '请输入 JSON 对象，如 {"key": "value"}',
    [DataType.ARRAY]: '请输入 JSON 数组，如 [1, 2, 3]',
    [DataType.FILE]: '请输入文件路径',
    [DataType.NULL]: '请输入 null',
    [DataType.UNDEFINED]: '请输入 undefined',
    [DataType.ANY]: '请输入值',
  };
  return placeholders[type] || '请输入值';
};
</script>

<template>
  <Dialog :open="open" :modal="false" @update:open="handleOpenChange">
    <DialogContent class="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>输入变量配置</DialogTitle>
        <DialogDescription>
          请为以下变量填写值，必填变量标记为红色星号
        </DialogDescription>
      </DialogHeader>

      <!-- 变量列表 -->
      <div class="max-h-[400px] overflow-y-auto space-y-4 py-4">
        <div
          v-if="localVariables.length === 0"
          class="text-center text-muted-foreground py-8"
        >
          暂无需要配置的输入变量
        </div>

        <div
          v-for="variable in localVariables"
          :key="variable.id"
          class="space-y-2"
        >
          <!-- 变量名称和类型标签 -->
          <div class="flex items-center gap-2">
            <Label class="text-sm font-medium">
              {{ variable.name }}
              <span v-if="variable.required" class="text-red-500 ml-1">*</span>
            </Label>
            <span
              :class="[
                'text-xs px-2 py-0.5 rounded-full',
                getTypeStyle(variable.type),
              ]"
            >
              {{ getTypeLabel(variable.type) }}
            </span>
          </div>

          <!-- 字符串类型 -->
          <Input
            v-if="variable.type === DataType.STRING"
            :model-value="variable.value"
            :placeholder="getPlaceholder(variable.type)"
            @update:model-value="handleValueChange(variable, $event)"
          />

          <!-- 数字类型 -->
          <Input
            v-else-if="variable.type === DataType.NUMBER"
            type="number"
            :model-value="variable.value"
            :placeholder="getPlaceholder(variable.type)"
            @update:model-value="handleValueChange(variable, $event)"
          />

          <!-- 对象和数组类型 - 使用 Monaco Editor -->
          <div
            v-else-if="
              variable.type === DataType.OBJECT || variable.type === DataType.ARRAY
            "
            :class="{ 'border border-red-500 rounded': jsonErrors[variable.id] }"
          >
            <MonacoEditor
              :model-value="variable.value"
              :placeholder="getPlaceholder(variable.type)"
              language="json"
              min-height="100px"
              max-height="200px"
              @update:model-value="handleValueChange(variable, $event)"
            />
            <p
              v-if="jsonErrors[variable.id]"
              class="text-xs text-red-500 mt-1"
            >
              {{ jsonErrors[variable.id] }}
            </p>
          </div>

          <!-- 文件类型（暂时作为文本输入） -->
          <Input
            v-else-if="variable.type === DataType.FILE"
            :model-value="variable.value"
            :placeholder="getPlaceholder(variable.type)"
            @update:model-value="handleValueChange(variable, $event)"
          />

          <!-- 默认输入 -->
          <Input
            v-else
            :model-value="variable.value"
            :placeholder="getPlaceholder(variable.type)"
            @update:model-value="handleValueChange(variable, $event)"
          />

          <!-- 必填验证错误提示 -->
          <p
            v-if="
              variable.required &&
              (variable.value === undefined ||
                variable.value === null ||
                variable.value === '')
            "
            class="text-xs text-red-500"
          >
            此变量为必填项
          </p>

          <!-- 子属性（Object 类型的嵌套属性） -->
          <div
            v-if="variable.children && variable.children.length > 0 && variable.type !== DataType.OBJECT && variable.type !== DataType.ARRAY"
            class="ml-4 pl-4 border-l-2 border-gray-200 space-y-3 mt-2"
          >
            <div
              v-for="child in variable.children"
              :key="child.id"
              class="space-y-1"
            >
              <div class="flex items-center gap-2">
                <Label class="text-sm">{{ child.name }}</Label>
                <span
                  v-if="child.required"
                  class="text-red-500 text-xs"
                >*</span>
                <span
                  :class="[
                    'text-xs px-1.5 py-0.5 rounded',
                    getTypeStyle(child.type),
                  ]"
                >
                  {{ getTypeLabel(child.type) }}
                </span>
              </div>

              <!-- 子属性输入控件 -->
              <Input
                v-if="child.type === DataType.STRING"
                :model-value="child.value"
                :placeholder="getPlaceholder(child.type)"
                size="sm"
                @update:model-value="handleValueChange(child, $event)"
              />
              <Input
                v-else-if="child.type === DataType.NUMBER"
                type="number"
                :model-value="child.value"
                :placeholder="getPlaceholder(child.type)"
                size="sm"
                @update:model-value="handleValueChange(child, $event)"
              />
              <Textarea
                v-else-if="
                  child.type === DataType.OBJECT || child.type === DataType.ARRAY
                "
                :model-value="child.value"
                :placeholder="getPlaceholder(child.type)"
                class="min-h-[60px] font-mono text-sm"
                @update:model-value="handleValueChange(child, $event)"
              />
              <Input
                v-else
                :model-value="child.value"
                :placeholder="getPlaceholder(child.type)"
                size="sm"
                @update:model-value="handleValueChange(child, $event)"
              />

              <!-- 子属性必填验证错误提示 -->
              <p
                v-if="
                  child.required &&
                  (child.value === undefined ||
                    child.value === null ||
                    child.value === '')
                "
                class="text-xs text-red-500"
              >
                此属性为必填项
              </p>
            </div>
          </div>
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" @click="handleCancel">
          取消
        </Button>
        <Button :disabled="!isValid" @click="handleConfirm">
          执行
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
