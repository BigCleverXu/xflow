<script setup lang="ts">
  import type { AuthParamMapping } from '@/types/model/node'
  import { Plus, Trash2 } from 'lucide-vue-next'
  import { computed } from 'vue'
  import Button from './ui/button/Button.vue'
  import Input from './ui/input/Input.vue'
  import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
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
    modelValue: AuthParamMapping[]
    lf: any
    nodeId: string
  }

  const props = defineProps<Props>()

  const emit = defineEmits<{
    (e: 'update:modelValue', value: AuthParamMapping[]): void
  }>()

  const params = computed({
    get: () => props.modelValue || [],
    set: value => emit('update:modelValue', value)
  })

  const isDuplicateKey = (id: string, key: string): boolean => {
    if (!key) return false
    return params.value.filter(p => p.key === key && p.id !== id).length > 0
  }

  const getKeyError = (key: string): string | undefined => {
    if (!key || key.trim() === '') {
      return 'key名称为必填属性，请补充完整'
    }
    const result = paramKeySchema.safeParse(key)
    if (!result.success) {
      return result.error.errors[0]?.message
    }
    return undefined
  }

  const getParamError = (param: AuthParamMapping): string | undefined => {
    if (isDuplicateKey(param.id, param.key)) {
      return '参数名重复'
    }
    return getKeyError(param.key)
  }

  const validate = () => {
    const errors: string[] = []
    params.value.forEach((param, index) => {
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
    const newParam: AuthParamMapping = {
      id: generateId('authParam'),
      key: '',
      location: 'header',
      valueType: 'fixed',
      sourceNodeId: '',
      sourceFieldPath: undefined,
      fixedValue: ''
    }
    params.value = [...params.value, newParam]
  }

  const deleteParam = (id: string) => {
    params.value = params.value.filter(p => p.id !== id)
  }

  const updateKey = (id: string, key: string) => {
    params.value = params.value.map(p => (p.id === id ? { ...p, key } : p))
  }

  const updateLocation = (id: string, location: 'header' | 'query') => {
    params.value = params.value.map(p => (p.id === id ? { ...p, location } : p))
  }

  const getValueSource = (param: AuthParamMapping): ValueSource => ({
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
  <div class="auth-params-editor space-y-3">
    <div class="flex items-center justify-between">
      <h4 class="text-sm font-medium">鉴权参数配置</h4>
      <Button variant="outline" size="sm" class="h-7 text-xs" @click="addParam">
        <Plus class="w-3 h-3 mr-1" />
        添加参数
      </Button>
    </div>

    <div v-if="params.length === 0" class="text-sm text-gray-500 py-4 text-center border border-dashed rounded-lg">暂无鉴权参数，点击上方按钮添加</div>

    <Table v-else class="border rounded-lg">
      <TableHeader>
        <TableRow class="bg-gray-50 hover:bg-gray-50">
          <TableHead class="w-[15%]">位置</TableHead>
          <TableHead class="w-[25%]">参数名</TableHead>
          <TableHead class="w-[50%]">值</TableHead>
          <TableHead class="w-[10%] text-center">操作</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="param in params" :key="param.id">
          <TableCell class="align-top">
            <Select :model-value="param.location || 'header'" @update:model-value="v => updateLocation(param.id, v as 'header' | 'query')">
              <SelectTrigger class="h-8 text-sm">
                <SelectValue placeholder="选择位置" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="header">Header</SelectItem>
                <SelectItem value="query">Query</SelectItem>
              </SelectContent>
            </Select>
          </TableCell>
          <TableCell class="align-top">
            <div class="space-y-1">
              <Input
                :model-value="param.key"
                :placeholder="param.location === 'query' ? '如 access_token' : '如 Authorization'"
                class="h-8 text-sm"
                :class="{ 'ring-1 ring-red-300 border-red-300': getParamError(param) }"
                @input="(e: Event) => updateKey(param.id, (e.target as HTMLInputElement).value)"
              />
              <p v-if="getParamError(param)" class="text-xs font-medium text-red-500">{{ getParamError(param) }}</p>
            </div>
          </TableCell>
          <TableCell class="align-top">
            <ValueSourceSelector :model-value="getValueSource(param)" :lf="lf" :node-id="nodeId" :enable-template="true" placeholder="输入值或选择变量..." @update:model-value="(valueSource: ValueSource) => updateValueSource(param.id, valueSource)" />
          </TableCell>
          <TableCell class="align-top">
            <div class="flex items-center justify-center">
              <Button variant="ghost" size="icon-sm" class="h-6 w-6 text-muted-foreground hover:text-destructive" @click="deleteParam(param.id)">
                <Trash2 class="w-3 h-3" />
              </Button>
            </div>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>

    <div class="text-xs text-gray-500 space-y-1">
      <p><strong>位置</strong>：选择参数添加到请求头(Header)还是URL查询参数(Query)</p>
      <p><strong>值</strong>：支持固定值或变量引用，固定值可使用 <code class="bg-gray-100 px-1 rounded" v-text="'{{nodeId.fieldPath}}'" /> 语法嵌入变量</p>
      <p><strong>示例</strong>：Header位置，键名Authorization，值 <code class="bg-gray-100 px-1 rounded" v-text="'Bearer {{nodeId.token}}'" /></p>
    </div>
  </div>
</template>
