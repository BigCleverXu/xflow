<script setup lang="ts">
  import type { BodyParamMapping } from '@/types/model/node'
  import type { CascaderOption, UpstreamNode } from '@/composables/useUpstreamNodes'
  import { buildCascaderOptions, useUpstreamNodes } from '@/composables/useUpstreamNodes'
  import { DataType } from '@/types/model/node'
  import { ChevronDown, ChevronRight, Edit, Link, Plus, Trash2, Unlink } from 'lucide-vue-next'
  import { computed, ref, toRef } from 'vue'
  import { cn } from '@/lib/utils'
  import Button from './ui/button/Button.vue'
  import Input from './ui/input/Input.vue'
  import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
  import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
  import { generateId } from '@/utils/typeUtils'

  interface Props {
    modelValue: BodyParamMapping[]
    lf: any
    nodeId: string
  }

  const props = defineProps<Props>()

  const emit = defineEmits<{
    (e: 'update:modelValue', value: BodyParamMapping[]): void
  }>()

  const lfRef = toRef(props, 'lf')
  const nodeIdRef = toRef(props, 'nodeId')

  const { upstreamNodes } = useUpstreamNodes(lfRef, nodeIdRef)

  const params = computed({
    get: () => props.modelValue || [],
    set: value => emit('update:modelValue', value)
  })

  const openPopoverId = ref<string | null>(null)
  const activePathMap = ref<Record<string, string[]>>({})

  const cascaderOptions = computed<CascaderOption[]>(() => {
    return buildCascaderOptions(upstreamNodes.value)
  })

  const getCurrentLevelOptions = (paramId: string): CascaderOption[] => {
    const activePath = activePathMap.value[paramId] || []
    if (activePath.length === 0) {
      return cascaderOptions.value
    }

    let currentOptions = cascaderOptions.value
    for (const pathValue of activePath) {
      const found = currentOptions.find(opt => opt.value === pathValue)
      if (found && found.children) {
        currentOptions = found.children
      } else {
        return []
      }
    }

    return currentOptions
  }

  const getValueSourceDisplay = (param: BodyParamMapping): string => {
    if (param.valueType === 'fixed') {
      return param.fixedValue || '输入固定值...'
    }
    if (param.sourceNodeId) {
      const node = upstreamNodes.value.find(n => n.id === param.sourceNodeId)
      if (node) {
        if (param.sourceFieldPath) {
          return `${node.label}.${param.sourceFieldPath}`
        }
        return node.label
      }
    }
    return '选择值来源...'
  }

  const hasValueSource = (param: BodyParamMapping): boolean => {
    if (param.valueType === 'fixed') {
      return !!param.fixedValue
    }
    return !!param.sourceNodeId
  }

  const isDuplicateKey = (id: string, key: string): boolean => {
    if (!key) return false
    return params.value.filter(p => p.key === key && p.id !== id).length > 0
  }

  const validationErrors = computed<string[]>(() => {
    const errors: string[] = []
    const keySet = new Set<string>()

    params.value.forEach((param, index) => {
      if (!param.key.trim()) {
        errors.push(`第${index + 1}行: 参数名不能为空`)
      }
      if (keySet.has(param.key) && param.key.trim()) {
        errors.push(`第${index + 1}行: 参数名"${param.key}"重复`)
      }
      if (param.key.trim()) {
        keySet.add(param.key)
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

    return errors
  })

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

  const toggleValueType = (paramId: string) => {
    params.value = params.value.map(p => {
      if (p.id === paramId) {
        const newType = p.valueType === 'node' ? 'fixed' : 'node'
        return {
          ...p,
          valueType: newType,
          sourceNodeId: newType === 'fixed' ? undefined : '',
          sourceFieldPath: undefined,
          fixedValue: newType === 'node' ? undefined : ''
        }
      }
      return p
    })
  }

  const updateFixedValue = (id: string, value: string) => {
    params.value = params.value.map(p => (p.id === id ? { ...p, fixedValue: value } : p))
  }

  const deleteParam = (id: string) => {
    params.value = params.value.filter(p => p.id !== id)
  }

  const updateKey = (id: string, key: string) => {
    params.value = params.value.map(p => (p.id === id ? { ...p, key } : p))
  }

  const handleOptionClick = (paramId: string, option: CascaderOption) => {
    const activePath = activePathMap.value[paramId] || []

    if (option.children && option.children.length > 0) {
      activePathMap.value[paramId] = [...activePath, option.value]
    } else {
      selectOption(paramId, option)
    }
  }

  const selectOption = (paramId: string, option: CascaderOption) => {
    const activePath = activePathMap.value[paramId] || []
    const nodeId = activePath[0] || option.value
    const fieldPath = activePath.length > 1 ? activePath[1] : option.value

    params.value = params.value.map(p => (p.id === paramId ? { ...p, sourceNodeId: nodeId, sourceFieldPath: fieldPath } : p))

    openPopoverId.value = null
    delete activePathMap.value[paramId]
  }

  const clearValueSource = (paramId: string) => {
    params.value = params.value.map(p => (p.id === paramId ? { ...p, sourceNodeId: '', sourceFieldPath: undefined } : p))
  }

  const goBack = (paramId: string) => {
    const activePath = activePathMap.value[paramId] || []
    if (activePath.length > 0) {
      activePathMap.value[paramId] = activePath.slice(0, -1)
    }
  }

  const handlePopoverOpen = (paramId: string, isOpen: boolean) => {
    if (isOpen) {
      openPopoverId.value = paramId
      activePathMap.value[paramId] = []
    } else if (openPopoverId.value === paramId) {
      openPopoverId.value = null
      delete activePathMap.value[paramId]
    }
  }

  const getTypeLabel = (dataType: DataType): string => {
    const labels: Record<DataType, string> = {
      [DataType.STRING]: 'string',
      [DataType.NUMBER]: 'number',
      [DataType.BOOLEAN]: 'boolean',
      [DataType.OBJECT]: 'object',
      [DataType.ARRAY]: 'array',
      [DataType.ANY]: 'any',
      [DataType.NULL]: 'null',
      [DataType.UNDEFINED]: 'undefined',
      [DataType.FILE]: 'file'
    }
    return labels[dataType] || 'any'
  }

  const getTypeLabelClass = (dataType: DataType): string => {
    const classes: Record<DataType, string> = {
      [DataType.STRING]: 'bg-green-100 text-green-700',
      [DataType.NUMBER]: 'bg-blue-100 text-blue-700',
      [DataType.BOOLEAN]: 'bg-purple-100 text-purple-700',
      [DataType.OBJECT]: 'bg-orange-100 text-orange-700',
      [DataType.ARRAY]: 'bg-yellow-100 text-yellow-700',
      [DataType.ANY]: 'bg-gray-100 text-gray-700',
      [DataType.NULL]: 'bg-gray-100 text-gray-700',
      [DataType.UNDEFINED]: 'bg-gray-100 text-gray-700',
      [DataType.FILE]: 'bg-pink-100 text-pink-700'
    }
    return classes[dataType] || 'bg-gray-100 text-gray-700'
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
              <Input :model-value="param.key" placeholder="输入参数名称" class="h-8 text-sm" :class="{ 'ring-red-200 ring-1': isDuplicateKey(param.id, param.key) }" @input="(e: Event) => updateKey(param.id, (e.target as HTMLInputElement).value)" />
              <div v-if="isDuplicateKey(param.id, param.key)" class="text-xs text-orange-500">参数名重复</div>
            </div>
          </TableCell>
          <TableCell>
            <div class="flex items-center gap-1">
              <button
                type="button"
                :class="cn('flex h-8 w-8 items-center justify-center rounded-md border shrink-0', param.valueType === 'fixed' ? 'bg-blue-50 border-blue-300 text-blue-600' : 'bg-transparent border-input text-muted-foreground')"
                :title="param.valueType === 'node' ? '切换到固定值' : '切换到节点属性'"
                @click="toggleValueType(param.id)"
              >
                <Edit v-if="param.valueType === 'fixed'" class="w-3.5 h-3.5" />
                <Link v-else class="w-3.5 h-3.5" />
              </button>

              <Input v-if="param.valueType === 'fixed'" :model-value="param.fixedValue" placeholder="输入固定值" class="h-8 text-sm flex-1" @input="(e: Event) => updateFixedValue(param.id, (e.target as HTMLInputElement).value)" />

              <Popover v-else :open="openPopoverId === param.id" @update:open="(isOpen: boolean) => handlePopoverOpen(param.id, isOpen)">
                <PopoverTrigger as-child>
                  <button
                    type="button"
                    :class="
                      cn(
                        'flex h-8 w-full items-center justify-between whitespace-nowrap rounded-md border px-3 py-1.5 text-xs shadow-sm',
                        'hover:bg-accent hover:text-accent-foreground',
                        'focus:outline-none focus:ring-1 focus:ring-ring',
                        hasValueSource(param) ? 'border-blue-300 bg-blue-50/50 text-blue-700' : 'border-input bg-transparent text-muted-foreground'
                      )
                    "
                  >
                    <span class="truncate flex items-center gap-1">
                      <Link v-if="hasValueSource(param)" class="w-3 h-3" />
                      <span>{{ getValueSourceDisplay(param) }}</span>
                    </span>
                    <div class="flex items-center gap-1 shrink-0">
                      <button v-if="hasValueSource(param)" type="button" class="hover:bg-blue-100 rounded p-0.5" title="取消链接" @click.stop="clearValueSource(param.id)">
                        <Unlink class="w-3 h-3" />
                      </button>
                      <ChevronDown class="w-3 h-3 opacity-50" />
                    </div>
                  </button>
                </PopoverTrigger>
                <PopoverContent class="w-72 p-0" align="start">
                  <div class="p-2">
                    <div v-if="(activePathMap[param.id] || []).length > 0" class="flex items-center gap-1 px-2 py-1.5 text-sm text-muted-foreground border-b mb-2 cursor-pointer hover:bg-accent rounded" @click="goBack(param.id)">
                      <ChevronRight class="w-4 h-4 rotate-180" />
                      <span>返回上一级</span>
                    </div>

                    <div class="max-h-48 overflow-y-auto">
                      <div v-for="option in getCurrentLevelOptions(param.id)" :key="option.value" :class="cn('flex items-center justify-between px-2 py-1.5 text-sm rounded cursor-pointer', 'hover:bg-accent hover:text-accent-foreground')" @click="handleOptionClick(param.id, option)">
                        <div class="flex items-center gap-2 flex-1 min-w-0">
                          <span class="truncate">{{ option.label }}</span>
                          <span v-if="option.dataType" :class="cn('px-1.5 py-0.5 text-xs rounded shrink-0', getTypeLabelClass(option.dataType))">
                            {{ getTypeLabel(option.dataType) }}
                          </span>
                        </div>
                        <ChevronRight v-if="option.children && option.children.length > 0" class="w-4 h-4 opacity-50 shrink-0" />
                      </div>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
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
