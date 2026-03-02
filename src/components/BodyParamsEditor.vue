<script setup lang="ts">
  import type { BodyParamMapping } from '@/types/model/node'
  import { Plus, Trash2 } from 'lucide-vue-next'
  import { computed } from 'vue'
  import Button from './ui/button/Button.vue'
  import Input from './ui/input/Input.vue'
  import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
  import { generateId } from '@/utils/typeUtils'
  import { getPropertyNameError, isInvalidPropertyName } from '@/utils/validationUtils'
  import ValueSourceSelector from './ValueSourceSelector.vue'

  interface ValueSource {
    valueType: 'node' | 'fixed'
    sourceNodeId?: string
    sourceFieldPath?: string
    fixedValue?: string
  }

  interface Props {
    modelValue: BodyParamMapping[]
    lf: any
    nodeId: string
  }

  const props = defineProps<Props>()

  const emit = defineEmits<{
    (e: 'update:modelValue', value: BodyParamMapping[]): void
  }>()

  const params = computed({
    get: () => props.modelValue || [],
    set: value => emit('update:modelValue', value)
  })

  const isDuplicateKey = (id: string, key: string): boolean => {
    if (!key) return false
    return params.value.filter(p => p.key === key && p.id !== id).length > 0
  }

  const isInvalidKey = (key: string): boolean => {
    return isInvalidPropertyName(key)
  }

  const getKeyError = (key: string): string | undefined => {
    return getPropertyNameError(key)
  }

  const validate = () => {
    const errors: string[] = []
    params.value.forEach((param, index) => {
      if (!param.key.trim()) {
        errors.push(`第${index + 1}行: 参数名不能为空`)
      }
      if (param.valueType === 'fixed') {
        if (!param.fixedValue?.trim()) {
          errors.push(`第${index + 1}行: 请输入固定值`)
        }
      } else {
        if (!param.sourceNodeId) {
          errors.push(`第${index + 1}行: 请选择值来源`)
        }
      }
    })
    return { valid: errors.length === 0, errors }
  }

  defineExpose({
    validate
  })

  const addParam = () => {
    const newParam: BodyParamMapping = {
      id: generateId('bodyParam'),
      key: '',
      valueType: 'node',
      sourceNodeId: '',
      sourceFieldPath: undefined,
      fixedValue: undefined
    }
    params.value = [...params.value, newParam]
  }

  const deleteParam = (id: string) => {
    params.value = params.value.filter(p => p.id !== id)
  }

  const updateKey = (id: string, key: string) => {
    params.value = params.value.map(p => (p.id === id ? { ...p, key } : p))
  }

  const getValueSource = (param: BodyParamMapping): ValueSource => ({
    valueType: param.valueType,
    sourceNodeId: param.sourceNodeId,
    sourceFieldPath: param.sourceFieldPath,
    fixedValue: param.fixedValue
  })

  const updateValueSource = (id: string, valueSource: ValueSource) => {
    params.value = params.value.map(p =>
      p.id === id
        ? {
            ...p,
            valueType: valueSource.valueType,
            sourceNodeId: valueSource.sourceNodeId,
            sourceFieldPath: valueSource.sourceFieldPath,
            fixedValue: valueSource.fixedValue
          }
        : p
    )
  }
</script>

<template>
  <div class="body-params-editor space-y-3">
    <div class="flex items-center justify-between">
      <h4 class="text-sm font-medium">请求体参数配置</h4>
      <Button variant="outline" size="sm" class="h-7 text-xs" @click="addParam">
        <Plus class="w-3 h-3 mr-1" />
        添加参数
      </Button>
    </div>

    <div v-if="params.length === 0" class="text-sm text-gray-500 py-4 text-center border border-dashed rounded-lg">暂无请求体参数，点击上方按钮添加</div>

    <Table v-else class="border rounded-lg">
      <TableHeader>
        <TableRow class="bg-gray-50 hover:bg-gray-50">
          <TableHead class="w-[35%]">键名</TableHead>
          <TableHead class="w-[55%]">值</TableHead>
          <TableHead class="w-[10%] text-center">操作</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="param in params" :key="param.id">
          <TableCell>
            <div class="space-y-1">
              <Input
                :model-value="param.key"
                placeholder="输入参数名称"
                class="h-8 text-sm"
                :class="{ 'ring-1 ring-red-300 border-red-300': isDuplicateKey(param.id, param.key) || isInvalidKey(param.key) }"
                @input="(e: Event) => updateKey(param.id, (e.target as HTMLInputElement).value)"
              />
              <div v-if="isDuplicateKey(param.id, param.key)" class="text-xs text-red-500">参数名重复</div>
              <div v-if="getKeyError(param.key)" class="text-xs text-red-500">{{ getKeyError(param.key) }}</div>
            </div>
          </TableCell>
          <TableCell>
            <ValueSourceSelector :model-value="getValueSource(param)" :lf="lf" :node-id="nodeId" placeholder="选择值来源..." @update:model-value="(valueSource: ValueSource) => updateValueSource(param.id, valueSource)" />
          </TableCell>
          <TableCell>
            <div class="flex items-center justify-center">
              <Button variant="ghost" size="icon-sm" class="h-6 w-6 text-muted-foreground hover:text-destructive" @click="deleteParam(param.id)">
                <Trash2 class="w-3 h-3" />
              </Button>
            </div>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>

    <p class="text-xs text-gray-500">配置HTTP请求体参数，参数值来源于上游节点的输出属性</p>
  </div>
</template>
