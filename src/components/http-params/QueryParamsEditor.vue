<script setup lang="ts">
import type { QueryParamMapping, ValueSource } from '@/types/model/node'
import { Trash2 } from 'lucide-vue-next'
import { computed } from 'vue'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import ValueSourceSelector from '@/components/selectors/ValueSourceSelector.vue'
import { generateId } from '@/utils/typeUtils'
import { getParamError } from '@/utils/validationUtils'
import { useParamsEditor } from './useParamsEditor'

interface Props {
  modelValue: QueryParamMapping[]
  lf: any
  nodeId: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: QueryParamMapping[]): void
}>()

const modelValueRef = computed(() => props.modelValue)

const {
  params,
  addParam,
  deleteParam,
  updateKey,
  getValueSource,
  updateValueSource,
  getParamError: getParamErrorMsg,
} = useParamsEditor<QueryParamMapping>({
  modelValue: modelValueRef,
  getKeyError: (param, allParams) => getParamError(allParams, param),
  createNewParam: () => ({
    id: generateId('queryParam'),
    key: '',
    valueType: 'fixed',
    sourceNodeId: '',
    sourceFieldPath: undefined,
    fixedValue: '',
  }),
  updateParamFromValueSource: (param, valueSource) => ({
    ...param,
    valueType: valueSource.valueType,
    sourceNodeId: valueSource.sourceNodeId,
    sourceFieldPath: valueSource.sourceFieldPath,
    fixedValue: valueSource.fixedValue,
  }),
})

const handleAddParam = () => {
  addParam((value) => emit('update:modelValue', value))
}

const handleDeleteParam = (id: string) => {
  deleteParam(id, (value) => emit('update:modelValue', value))
}

const handleUpdateKey = (id: string, key: string) => {
  updateKey(id, key, (value) => emit('update:modelValue', value))
}

const handleUpdateValueSource = (id: string, valueSource: ValueSource) => {
  updateValueSource(id, valueSource, (value) =>
    emit('update:modelValue', value),
  )
}
</script>

<template>
  <div class="query-params-editor space-y-3">
    <div
      class="flex flex-col sm:flex-row sm:items-center justify-between gap-2"
    >
      <h4 class="text-sm font-medium">请求参数配置</h4>
      <Button
        variant="outline"
        size="sm"
        class="h-7 text-xs"
        @click="handleAddParam"
      >
        <Trash2 class="w-3 h-3 mr-1" />
        添加参数
      </Button>
    </div>

    <div
      v-if="params.length === 0"
      class="text-sm text-gray-500 py-4 text-center border border-dashed rounded-lg"
    >
      暂无请求参数，点击上方按钮添加
    </div>

    <template v-else>
      <Table class="hidden sm:table border rounded-lg">
        <TableHeader>
          <TableRow class="bg-gray-50 hover:bg-gray-50">
            <TableHead class="w-[35%]">参数名称</TableHead>
            <TableHead class="w-[55%]">参数值</TableHead>
            <TableHead class="w-[10%] text-center">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="param in params" :key="param.id">
            <TableCell class="align-top py-2">
              <div class="space-y-1">
                <Input
                  :model-value="param.key"
                  placeholder="输入参数名称"
                  class="h-8 text-sm"
                  :class="{
                    'ring-1 ring-red-300 border-red-300':
                      getParamErrorMsg(param),
                  }"
                  @input="
                    (e: Event) =>
                      handleUpdateKey(
                        param.id,
                        (e.target as HTMLInputElement).value,
                      )
                  "
                />
                <p
                  v-if="getParamErrorMsg(param)"
                  class="text-xs font-medium text-red-500"
                >
                  {{ getParamErrorMsg(param) }}
                </p>
              </div>
            </TableCell>
            <TableCell class="align-top py-2">
              <ValueSourceSelector
                :model-value="getValueSource(param)"
                :lf="lf"
                :node-id="nodeId"
                placeholder="输入固定值或选择变量..."
                @update:model-value="
                  (valueSource: ValueSource) =>
                    handleUpdateValueSource(param.id, valueSource)
                "
              />
            </TableCell>
            <TableCell class="align-top py-2">
              <div class="flex items-center justify-center">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  class="h-6 w-6 text-muted-foreground hover:text-destructive"
                  @click="handleDeleteParam(param.id)"
                >
                  <Trash2 class="w-3 h-3" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>

      <div class="sm:hidden space-y-3">
        <div
          v-for="param in params"
          :key="param.id"
          class="border rounded-lg p-3 space-y-3"
        >
          <div class="space-y-1">
            <Label>参数名称</Label>
            <Input
              :model-value="param.key"
              placeholder="输入参数名称"
              class="h-8 text-sm"
              :class="{
                'ring-1 ring-red-300 border-red-300': getParamErrorMsg(param),
              }"
              @input="
                (e: Event) =>
                  handleUpdateKey(
                    param.id,
                    (e.target as HTMLInputElement).value,
                  )
              "
            />
            <p
              v-if="getParamErrorMsg(param)"
              class="text-xs font-medium text-red-500"
            >
              {{ getParamErrorMsg(param) }}
            </p>
          </div>
          <div class="space-y-1">
            <Label>参数值</Label>
            <ValueSourceSelector
              :model-value="getValueSource(param)"
              :lf="lf"
              :node-id="nodeId"
              placeholder="输入固定值或选择变量..."
              @update:model-value="
                (valueSource: ValueSource) =>
                  handleUpdateValueSource(param.id, valueSource)
              "
            />
          </div>
          <div class="flex justify-end">
            <Button
              variant="ghost"
              size="icon-sm"
              class="h-6 w-6 text-muted-foreground hover:text-destructive"
              @click="handleDeleteParam(param.id)"
            >
              <Trash2 class="w-3 h-3" />
            </Button>
          </div>
        </div>
      </div>
    </template>

    <div class="text-xs text-gray-500 space-y-1">
      <p>
        配置URL查询参数，参数将以
        <code class="bg-gray-100 px-1 rounded">?key=value</code>
        格式附加到请求URL后
      </p>
      <p><strong>参数值</strong>：支持固定值或引用上游节点输出属性</p>
    </div>
  </div>
</template>
