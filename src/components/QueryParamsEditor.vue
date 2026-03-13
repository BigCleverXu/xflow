<script setup lang="ts">
import type { QueryParamMapping } from '@/types/model/node'
import { Plus, Trash2 } from 'lucide-vue-next'
import { computed } from 'vue'
import Button from './ui/button/Button.vue'
import Input from './ui/input/Input.vue'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { generateId } from '@/utils/typeUtils'
import { paramKeySchema } from '@/schemas/httpParamsSchema'
import ValueSourceSelector from './ValueSourceSelector.vue'

interface ValueSource {
  valueType: 'node' | 'fixed'
  sourceNodeId?: string
  sourceFieldPath?: string
  fixedValue?: string
}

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

const isDuplicateKey = (id: string, key: string): boolean => {
  if (!key) return false
  return params.value.filter((p) => p.key === key && p.id !== id).length > 0
}

const getKeyError = (key: string): string | undefined => {
  if (!key || key.trim() === '') {
    return '参数key不能为空'
  }
  const result = paramKeySchema.safeParse(key)
  if (!result.success) {
    return result.error.errors[0]?.message
  }
  return undefined
}

const getParamError = (param: QueryParamMapping): string | undefined => {
  if (isDuplicateKey(param.id, param.key)) {
    return '参数名重复'
  }
  return getKeyError(param.key)
}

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

const getValueSource = (param: QueryParamMapping): ValueSource => ({
  valueType: param.valueType,
  sourceNodeId: param.sourceNodeId,
  sourceFieldPath: param.sourceFieldPath,
  fixedValue: param.fixedValue,
})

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
</script>

<template>
  <div class="query-params-editor space-y-3">
    <div
      class="flex flex-col sm:flex-row sm:items-center justify-between gap-2"
    >
      <h4 class="text-sm font-medium">请求参数配置</h4>
      <Button variant="outline" size="sm" class="h-7 text-xs" @click="addParam">
        <Plus class="w-3 h-3 mr-1" />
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
            <TableHead class="w-[30%]">参数名称</TableHead>
            <TableHead class="w-[60%]">参数值</TableHead>
            <TableHead class="w-[10%] text-center">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="param in params" :key="param.id">
            <TableCell class="align-top">
              <div class="space-y-1">
                <Input
                  :model-value="param.key"
                  placeholder="输入参数名称"
                  class="h-8 text-sm"
                  :class="{
                    'ring-1 ring-red-300 border-red-300': getParamError(param),
                  }"
                  @input="
                    (e: Event) =>
                      updateKey(param.id, (e.target as HTMLInputElement).value)
                  "
                />
                <p
                  v-if="getParamError(param)"
                  class="text-xs font-medium text-red-500"
                >
                  {{ getParamError(param) }}
                </p>
              </div>
            </TableCell>
            <TableCell class="align-top">
              <ValueSourceSelector
                :model-value="getValueSource(param)"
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
                  @click="deleteParam(param.id)"
                >
                  <Trash2 class="w-3 h-3" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>

      <div class="sm:hidden divide-y border rounded-lg">
        <div v-for="param in params" :key="param.id" class="p-3 space-y-3">
          <div class="space-y-1">
            <label class="text-xs font-medium text-gray-500">参数名称</label>
            <Input
              :model-value="param.key"
              placeholder="输入参数名称"
              class="h-8 text-sm"
              :class="{
                'ring-1 ring-red-300 border-red-300': getParamError(param),
              }"
              @input="
                (e: Event) =>
                  updateKey(param.id, (e.target as HTMLInputElement).value)
              "
            />
            <p
              v-if="getParamError(param)"
              class="text-xs font-medium text-red-500"
            >
              {{ getParamError(param) }}
            </p>
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-gray-500">参数值</label>
            <ValueSourceSelector
              :model-value="getValueSource(param)"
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
              @click="deleteParam(param.id)"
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
