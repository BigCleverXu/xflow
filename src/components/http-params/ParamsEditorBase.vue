<script setup lang="ts" generic="T extends BaseParam">
import type { ValueSource } from '@/types/model/node'
import { Plus, Trash2 } from 'lucide-vue-next'
import { computed } from 'vue'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import ValueSourceSelector from '@/components/selectors/ValueSourceSelector.vue'

// 基础参数类型
export interface BaseParam {
  id: string
  key: string
  valueType: 'node' | 'fixed'
  sourceNodeId?: string
  sourceFieldPath?: string
  fixedValue?: string
}

interface Props {
  modelValue: T[]
  lf: any
  nodeId: string
  title: string
  addButtonText?: string
  emptyText?: string
  keyPlaceholder?: string
  valuePlaceholder?: string
  keyLabel?: string
  valueLabel?: string
  keyColumnWidth?: string
  valueColumnWidth?: string
}

const props = withDefaults(defineProps<Props>(), {
  addButtonText: '添加参数',
  emptyText: '暂无参数，点击上方按钮添加',
  keyPlaceholder: '输入参数名称',
  valuePlaceholder: '输入固定值或选择变量...',
  keyLabel: '参数名称',
  valueLabel: '参数值',
  keyColumnWidth: '30%',
  valueColumnWidth: '60%',
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: T[]): void
  (e: 'add'): void
  (e: 'delete', id: string): void
  (e: 'updateKey', id: string, key: string): void
  (e: 'updateValueSource', id: string, valueSource: ValueSource): void
}>()

const params = computed({
  get: () => props.modelValue || [],
  set: (value) => emit('update:modelValue', value),
})

const handleAdd = () => {
  emit('add')
}

const handleDelete = (id: string) => {
  emit('delete', id)
}

const handleUpdateKey = (id: string, event: Event) => {
  const value = (event.target as HTMLInputElement).value
  emit('updateKey', id, value)
}

const handleUpdateValueSource = (id: string, valueSource: ValueSource) => {
  emit('updateValueSource', id, valueSource)
}

// 获取参数错误信息 - 由子组件通过插槽自定义
const getParamError = (_param: T): string | undefined => {
  return undefined
}

// 暴露给子组件使用的方法和属性
defineExpose({
  params,
  handleAdd,
  handleDelete,
  handleUpdateKey,
  handleUpdateValueSource,
  getParamError,
})
</script>

<template>
  <div class="params-editor-base space-y-3">
    <!-- 标题栏插槽 -->
    <div
      class="flex flex-col sm:flex-row sm:items-center justify-between gap-2"
    >
      <slot name="header">
        <h4 class="text-sm font-medium">{{ title }}</h4>
      </slot>
      <div class="flex items-center gap-2 flex-wrap">
        <slot name="header-actions">
          <Button
            variant="outline"
            size="sm"
            class="h-7 text-xs"
            @click="handleAdd"
          >
            <Plus class="w-3 h-3 mr-1" />
            {{ addButtonText }}
          </Button>
        </slot>
      </div>
    </div>

    <!-- 标题下方额外内容插槽 -->
    <slot name="after-header" />

    <!-- 空状态 -->
    <div
      v-if="params.length === 0"
      class="text-sm text-gray-500 py-4 text-center border border-dashed rounded-lg"
    >
      <slot name="empty">
        {{ emptyText }}
      </slot>
    </div>

    <!-- 参数列表 -->
    <template v-else>
      <!-- 内容前置插槽（如分组标题） -->
      <slot name="before-content" />

      <!-- 桌面端表格布局 -->
      <Table class="hidden sm:table border rounded-lg">
        <TableHeader>
          <TableRow class="bg-gray-50 hover:bg-gray-50">
            <TableHead :style="{ width: keyColumnWidth }">
              <slot name="key-header">{{ keyLabel }}</slot>
            </TableHead>
            <TableHead :style="{ width: valueColumnWidth }">
              <slot name="value-header">{{ valueLabel }}</slot>
            </TableHead>
            <TableHead class="w-[10%] text-center">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <!-- 表格行插槽 - 允许完全自定义 -->
          <slot
            name="table-rows"
            :params="params"
            :handle-update-key="handleUpdateKey"
            :handle-delete="handleDelete"
          >
            <TableRow v-for="param in params" :key="param.id">
              <TableCell class="align-top">
                <slot name="key-cell" :param="param">
                  <div class="space-y-1">
                    <Input
                      :model-value="param.key"
                      :placeholder="keyPlaceholder"
                      class="h-8 text-sm"
                      :class="{
                        'ring-1 ring-red-300 border-red-300':
                          getParamError(param),
                      }"
                      @input="(e: Event) => handleUpdateKey(param.id, e)"
                    />
                    <p
                      v-if="getParamError(param)"
                      class="text-xs font-medium text-red-500"
                    >
                      {{ getParamError(param) }}
                    </p>
                  </div>
                </slot>
              </TableCell>
              <TableCell class="align-top">
                <slot name="value-cell" :param="param">
                  <ValueSourceSelector
                    :model-value="{
                      valueType: param.valueType,
                      sourceNodeId: param.sourceNodeId,
                      sourceFieldPath: param.sourceFieldPath,
                      fixedValue: param.fixedValue,
                    }"
                    :lf="lf"
                    :node-id="nodeId"
                    :placeholder="valuePlaceholder"
                    @update:model-value="
                      (valueSource: ValueSource) =>
                        handleUpdateValueSource(param.id, valueSource)
                    "
                  />
                </slot>
              </TableCell>
              <TableCell class="align-top">
                <div class="flex items-center justify-center">
                  <slot name="action-cell" :param="param">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      class="h-6 w-6 text-muted-foreground hover:text-destructive"
                      @click="handleDelete(param.id)"
                    >
                      <Trash2 class="w-3 h-3" />
                    </Button>
                  </slot>
                </div>
              </TableCell>
            </TableRow>
          </slot>
        </TableBody>
      </Table>

      <!-- 移动端卡片布局 -->
      <div class="sm:hidden divide-y border rounded-lg">
        <!-- 移动端卡片插槽 -->
        <slot
          name="mobile-cards"
          :params="params"
          :handle-update-key="handleUpdateKey"
          :handle-delete="handleDelete"
        >
          <div v-for="param in params" :key="param.id" class="p-3 space-y-3">
            <div class="space-y-1">
              <label class="text-xs font-medium text-gray-500">{{
                keyLabel
              }}</label>
              <slot name="mobile-key-input" :param="param">
                <Input
                  :model-value="param.key"
                  :placeholder="keyPlaceholder"
                  class="h-8 text-sm"
                  :class="{
                    'ring-1 ring-red-300 border-red-300': getParamError(param),
                  }"
                  @input="(e: Event) => handleUpdateKey(param.id, e)"
                />
              </slot>
              <p
                v-if="getParamError(param)"
                class="text-xs font-medium text-red-500"
              >
                {{ getParamError(param) }}
              </p>
            </div>
            <div class="space-y-1">
              <label class="text-xs font-medium text-gray-500">{{
                valueLabel
              }}</label>
              <slot name="mobile-value-input" :param="param">
                <ValueSourceSelector
                  :model-value="{
                    valueType: param.valueType,
                    sourceNodeId: param.sourceNodeId,
                    sourceFieldPath: param.sourceFieldPath,
                    fixedValue: param.fixedValue,
                  }"
                  :lf="lf"
                  :node-id="nodeId"
                  :placeholder="valuePlaceholder"
                  @update:model-value="
                    (valueSource: ValueSource) =>
                      handleUpdateValueSource(param.id, valueSource)
                  "
                />
              </slot>
            </div>
            <div class="flex justify-end">
              <slot name="mobile-action" :param="param">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  class="h-6 w-6 text-muted-foreground hover:text-destructive"
                  @click="handleDelete(param.id)"
                >
                  <Trash2 class="w-3 h-3" />
                </Button>
              </slot>
            </div>
          </div>
        </slot>
      </div>

      <!-- 内容后置插槽 -->
      <slot name="after-content" />
    </template>

    <!-- 底部说明插槽 -->
    <div class="text-xs text-gray-500 space-y-1">
      <slot name="footer" />
    </div>
  </div>
</template>
