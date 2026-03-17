<script setup lang="ts">
import type { QueryParamMapping, ValueSource } from '@/types/model/node'
import { Trash2 } from 'lucide-vue-next'
import { computed } from 'vue'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import { TableCell, TableRow } from '@/components/ui/table'
import ParamsEditorBase from './ParamsEditorBase.vue'
import ValueSourceSelector from '@/components/selectors/ValueSourceSelector.vue'
import { generateId } from '@/utils/typeUtils'
import { getParamError } from '@/utils/validationUtils'

interface Props {
  modelValue: QueryParamMapping[]
  lf: any
  nodeId: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: QueryParamMapping[]): void
}>()

const params = computed({
  get: () => props.modelValue || [],
  set: (value) => emit('update:modelValue', value),
})

const addParam = () => {
  const newParam: QueryParamMapping = {
    id: generateId('queryParam'),
    key: '',
    valueType: 'fixed',
    sourceNodeId: '',
    sourceFieldPath: undefined,
    fixedValue: '',
  }
  params.value = [...params.value, newParam]
}

const deleteParam = (id: string) => {
  params.value = params.value.filter((p) => p.id !== id)
}

const updateKey = (id: string, key: string) => {
  params.value = params.value.map((p) => (p.id === id ? { ...p, key } : p))
}

const updateValueSource = (id: string, valueSource: ValueSource) => {
  params.value = params.value.map((p) =>
    p.id === id
      ? {
          ...p,
          valueType: valueSource.valueType,
          sourceNodeId: valueSource.sourceNodeId,
          sourceFieldPath: valueSource.sourceFieldPath,
          fixedValue: valueSource.fixedValue,
        }
      : p,
  )
}

const getParamErrorMsg = (param: QueryParamMapping): string | undefined => {
  return getParamError(params.value, param)
}
</script>

<template>
  <ParamsEditorBase
    v-model="params"
    :lf="lf"
    :node-id="nodeId"
    title="请求参数配置"
    add-button-text="添加参数"
    empty-text="暂无请求参数，点击上方按钮添加"
    key-placeholder="输入参数名称"
    value-placeholder="输入固定值或选择变量..."
    key-label="参数名称"
    value-label="参数值"
    @add="addParam"
    @delete="deleteParam"
    @update-key="updateKey"
    @update-value-source="updateValueSource"
  >
    <!-- 自定义表格行以支持错误提示 -->
    <template
      #table-rows="{ params: paramList, handleUpdateKey, handleDelete }"
    >
      <TableRow v-for="param in paramList" :key="param.id">
        <TableCell class="align-top">
          <div class="space-y-1">
            <Input
              :model-value="param.key"
              placeholder="输入参数名称"
              class="h-8 text-sm"
              :class="{
                'ring-1 ring-red-300 border-red-300': getParamErrorMsg(param),
              }"
              @input="(e: Event) => handleUpdateKey(param.id, e)"
            />
            <p
              v-if="getParamErrorMsg(param)"
              class="text-xs font-medium text-red-500"
            >
              {{ getParamErrorMsg(param) }}
            </p>
          </div>
        </TableCell>
        <TableCell class="align-top">
          <ValueSourceSelector
            :model-value="{
              valueType: param.valueType,
              sourceNodeId: param.sourceNodeId,
              sourceFieldPath: param.sourceFieldPath,
              fixedValue: param.fixedValue,
            }"
            :lf="lf"
            :node-id="nodeId"
            placeholder="输入固定值或选择变量..."
            @update:model-value="
              (valueSource: ValueSource) =>
                updateValueSource(param.id, valueSource)
            "
          />
        </TableCell>
        <TableCell class="align-top">
          <div class="flex items-center justify-center">
            <Button
              variant="ghost"
              size="icon-sm"
              class="h-6 w-6 text-muted-foreground hover:text-destructive"
              @click="handleDelete(param.id)"
            >
              <Trash2 class="w-3 h-3" />
            </Button>
          </div>
        </TableCell>
      </TableRow>
    </template>

    <!-- 移动端卡片 -->
    <template
      #mobile-cards="{ params: paramList, handleUpdateKey, handleDelete }"
    >
      <div v-for="param in paramList" :key="param.id" class="p-3 space-y-3">
        <div class="space-y-1">
          <label class="text-xs font-medium text-gray-500">参数名称</label>
          <Input
            :model-value="param.key"
            placeholder="输入参数名称"
            class="h-8 text-sm"
            :class="{
              'ring-1 ring-red-300 border-red-300': getParamErrorMsg(param),
            }"
            @input="(e: Event) => handleUpdateKey(param.id, e)"
          />
          <p
            v-if="getParamErrorMsg(param)"
            class="text-xs font-medium text-red-500"
          >
            {{ getParamErrorMsg(param) }}
          </p>
        </div>
        <div class="space-y-1">
          <label class="text-xs font-medium text-gray-500">参数值</label>
          <ValueSourceSelector
            :model-value="{
              valueType: param.valueType,
              sourceNodeId: param.sourceNodeId,
              sourceFieldPath: param.sourceFieldPath,
              fixedValue: param.fixedValue,
            }"
            :lf="lf"
            :node-id="nodeId"
            placeholder="输入固定值或选择变量..."
            @update:model-value="
              (valueSource: ValueSource) =>
                updateValueSource(param.id, valueSource)
            "
          />
        </div>
        <div class="flex justify-end">
          <Button
            variant="ghost"
            size="icon-sm"
            class="h-6 w-6 text-muted-foreground hover:text-destructive"
            @click="handleDelete(param.id)"
          >
            <Trash2 class="w-3 h-3" />
          </Button>
        </div>
      </div>
    </template>

    <!-- 底部说明 -->
    <template #footer>
      <p>
        配置URL查询参数，参数将以
        <code class="bg-gray-100 px-1 rounded">?key=value</code>
        格式附加到请求URL后
      </p>
      <p><strong>参数值</strong>：支持固定值或引用上游节点输出属性</p>
    </template>
  </ParamsEditorBase>
</template>
