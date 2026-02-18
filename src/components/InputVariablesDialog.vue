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
import { getTypeLabelCn, getTypeStyle } from '@/utils/dataTypeHelpers';

interface Props {
  open: boolean;
  variables: InputVariable[];
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void;
  (e: 'confirm', variables: InputVariable[]): void;
  (e: 'cancel'): void;
}>();

const localVariables = ref<InputVariable[]>([]);
const jsonErrors = ref<Record<string, string>>({});

watch(
  () => props.variables,
  (newVariables) => {
    localVariables.value = newVariables.map((v) => ({
      ...v,
      value: '',
      children: v.children?.map((c) => ({
        ...c,
        value: '',
      })),
    }));
    jsonErrors.value = {};
  },
  { immediate: true, deep: true }
);

const isVariableValid = (variable: InputVariable): boolean => {
  if (!variable.required) {
    return true;
  }

  const value = variable.value;

  if (value === undefined || value === null || value === '') {
    return false;
  }

  if (variable.type === DataType.OBJECT || variable.type === DataType.ARRAY) {
    if (jsonErrors.value[variable.id]) {
      return false;
    }
  }

  return true;
};

const isValid = computed(() => {
  for (const variable of localVariables.value) {
    if (!isVariableValid(variable)) {
      return false;
    }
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

const handleValueChange = (variable: InputVariable, value: any) => {
  variable.value = value;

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

const handleConfirm = () => {
  if (!isValid.value) {
    return;
  }

  const processedVariables = localVariables.value.map((v) => {
    let processedValue = v.value;

    if (
      (v.type === DataType.OBJECT || v.type === DataType.ARRAY) &&
      typeof v.value === 'string' &&
      v.value.trim() !== ''
    ) {
      try {
        processedValue = JSON.parse(v.value);
      } catch {
      }
    }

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

const handleCancel = () => {
  emit('cancel');
  emit('update:open', false);
};

const handleOpenChange = (isOpen: boolean) => {
  emit('update:open', isOpen);
  if (!isOpen) {
    emit('cancel');
  }
};

const PLACEHOLDER_MAP: Record<DataType, string> = {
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

const getPlaceholder = (type: DataType): string => {
  return PLACEHOLDER_MAP[type] || '请输入值';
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
              {{ getTypeLabelCn(variable.type) }}
            </span>
          </div>

          <Input
            v-if="variable.type === DataType.STRING"
            :model-value="variable.value"
            :placeholder="getPlaceholder(variable.type)"
            @update:model-value="handleValueChange(variable, $event)"
          />

          <Input
            v-else-if="variable.type === DataType.NUMBER"
            type="number"
            :model-value="variable.value"
            :placeholder="getPlaceholder(variable.type)"
            @update:model-value="handleValueChange(variable, $event)"
          />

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

          <Input
            v-else-if="variable.type === DataType.FILE"
            :model-value="variable.value"
            :placeholder="getPlaceholder(variable.type)"
            @update:model-value="handleValueChange(variable, $event)"
          />

          <Input
            v-else
            :model-value="variable.value"
            :placeholder="getPlaceholder(variable.type)"
            @update:model-value="handleValueChange(variable, $event)"
          />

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
                  {{ getTypeLabelCn(child.type) }}
                </span>
              </div>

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
