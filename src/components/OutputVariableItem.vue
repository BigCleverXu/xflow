<script setup lang="ts">
  import type { InputVariable } from '@/types/model/node'
  import { DataType } from '@/types/model/node'
  import { ChevronDown, ChevronRight, Plus, X, Link, Unlink, Edit } from 'lucide-vue-next'
  import { computed, ref, watch } from 'vue'
  import { cn } from '@/lib/utils'
  import Input from './ui/input/Input.vue'
  import Select from './ui/select/Select.vue'
  import SelectContent from './ui/select/SelectContent.vue'
  import SelectItem from './ui/select/SelectItem.vue'
  import SelectTrigger from './ui/select/SelectTrigger.vue'
  import SelectValue from './ui/select/SelectValue.vue'
  import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
  import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
  import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
  import { getTypeLabel, getTypeColor, TYPE_SELECT_OPTIONS } from '@/utils/dataTypeHelpers'
  import { generateId } from '@/utils/typeUtils'
  import { getPropertyNameError, isInvalidPropertyName } from '@/utils/validationUtils'
  import { shouldConvertType } from '@/utils/typeConversion'
  import type { UpstreamNode, CascaderOption } from '@/composables/useUpstreamNodes'
  import { buildCascaderOptions } from '@/composables/useUpstreamNodes'

  interface Props {
    variable: InputVariable
    depth?: number
    upstreamNodes: UpstreamNode[]
    duplicateVariableIds?: Set<string>
  }

  const props = withDefaults(defineProps<Props>(), {
    depth: 0,
    duplicateVariableIds: () => new Set()
  })

  const emit = defineEmits<{
    (e: 'update', variable: InputVariable): void
    (e: 'delete'): void
    (e: 'addChild'): void
  }>()

  const isObjectType = computed(() => props.variable.type === DataType.OBJECT)
  const hasChildren = computed(() => props.variable.children && props.variable.children.length > 0)
  const isDuplicate = computed(() => props.duplicateVariableIds.has(props.variable.id))
  const isInvalidName = computed(() => isInvalidPropertyName(props.variable.name || ''))
  const getNameError = () => getPropertyNameError(props.variable.name || '')

  const shouldDisableValueSource = computed(() => {
    return isObjectType.value && hasChildren.value
  })

  const isOpen = ref(false)
  const activePath = ref<string[]>([])
  const isExpanded = ref(true)

  watch(hasChildren, (newVal) => {
    if (newVal && (props.variable.sourceNodeId || props.variable.sourceFieldPath)) {
      clearValueSource()
    }
  })

  const cascaderOptions = computed<CascaderOption[]>(() => {
    return buildCascaderOptions(props.upstreamNodes)
  })

  const currentLevelOptions = computed<CascaderOption[]>(() => {
    if (activePath.value.length === 0) {
      return cascaderOptions.value
    }

    let currentOptions = cascaderOptions.value
    for (const pathValue of activePath.value) {
      const found = currentOptions.find(opt => opt.value === pathValue)
      if (found && found.children) {
        currentOptions = found.children
      } else {
        return []
      }
    }

    return currentOptions
  })

  const valueSourceDisplay = computed<string>(() => {
    if (props.variable.sourceNodeId) {
      const node = props.upstreamNodes.find(n => n.id === props.variable.sourceNodeId)
      if (node) {
        if (props.variable.sourceFieldPath) {
          return `${node.label}.${props.variable.sourceFieldPath}`
        }
        return node.label
      }
    }

    return '选择来源'
  })

  const hasValueSource = computed(() => {
    return props.variable.isFixedValue || props.variable.sourceNodeId
  })

  const updateName = (event: Event) => {
    const target = event.target as HTMLInputElement
    emit('update', {
      ...props.variable,
      name: target.value
    })
  }

  const updateType = (value: unknown) => {
    if (typeof value !== 'string') return
    const newType = value as DataType
    const updatedVariable: InputVariable = {
      ...props.variable,
      type: newType
    }
    if (newType === DataType.OBJECT && !props.variable.children) {
      updatedVariable.children = []
    }
    if (newType !== DataType.OBJECT) {
      delete updatedVariable.children
    }
    emit('update', updatedVariable)
  }

  const toggleValueType = () => {
    const newType = props.variable.isFixedValue ? false : true
    if (newType) {
      emit('update', {
        ...props.variable,
        isFixedValue: true,
        fixedValue: props.variable.fixedValue || '',
        sourceNodeId: undefined,
        sourceFieldPath: undefined
      })
    } else {
      emit('update', {
        ...props.variable,
        isFixedValue: false,
        fixedValue: undefined,
        sourceNodeId: undefined,
        sourceFieldPath: undefined
      })
    }
  }

  const updateFixedValue = (event: Event) => {
    const target = event.target as HTMLInputElement
    emit('update', {
      ...props.variable,
      fixedValue: target.value
    })
  }

  const handleOptionClick = (option: CascaderOption) => {
    if (option.children && option.children.length > 0) {
      activePath.value = [...activePath.value, option.value]
    } else {
      selectOption(option)
    }
  }

  const selectOption = (option: CascaderOption) => {
    const nodeId = activePath.value[0] || option.value
    const pathParts = activePath.value.slice(1)
    if (option.value) {
      pathParts.push(option.value)
    }
    const fieldPath = pathParts.length > 0 ? pathParts.join('.') : undefined

    const sourceDataType = option.dataType || DataType.ANY
    const currentType = props.variable.type
    const newType = shouldConvertType(currentType, sourceDataType) ? sourceDataType : currentType

    const updatedVariable: InputVariable = {
      ...props.variable,
      sourceNodeId: nodeId,
      sourceFieldPath: fieldPath,
      isFixedValue: false,
      fixedValue: undefined,
      type: newType
    }

    if (newType === DataType.OBJECT && !props.variable.children) {
      updatedVariable.children = []
    }
    if (newType !== DataType.OBJECT) {
      delete updatedVariable.children
    }

    emit('update', updatedVariable)

    isOpen.value = false
    resetState()
  }

  const clearValueSource = () => {
    emit('update', {
      ...props.variable,
      sourceNodeId: undefined,
      sourceFieldPath: undefined,
      isFixedValue: false,
      fixedValue: undefined
    })
  }

  const resetState = () => {
    activePath.value = []
  }

  const goBack = () => {
    if (activePath.value.length > 0) {
      activePath.value = activePath.value.slice(0, -1)
    }
  }

  const updateChild = (index: number, child: InputVariable) => {
    const newChildren = [...(props.variable.children || [])]
    newChildren[index] = child
    emit('update', {
      ...props.variable,
      children: newChildren
    })
  }

  const deleteChild = (index: number) => {
    const newChildren = [...(props.variable.children || [])]
    newChildren.splice(index, 1)
    emit('update', {
      ...props.variable,
      children: newChildren
    })
  }

  const addChildToSelf = () => {
    const newChild: InputVariable = {
      id: generateId('var'),
      name: '',
      type: DataType.STRING
    }
    const newChildren = [...(props.variable.children || []), newChild]
    emit('update', {
      ...props.variable,
      children: newChildren
    })
  }

  const addChild = () => {
    if (props.depth === 0) {
      emit('addChild')
    } else {
      addChildToSelf()
    }
  }

  const indentStyle = computed(() => ({
    paddingLeft: `${props.depth * 20}px`
  }))
</script>

<template>
  <Collapsible v-if="isObjectType" v-model:open="isExpanded" class="variable-item">
    <div :style="indentStyle" class="flex items-center gap-1.5 py-1.5 border-b border-gray-100 hover:bg-gray-50/50 transition-colors group">
      <div v-if="depth > 0" class="flex items-center">
        <div class="w-4 h-4 flex items-center justify-center text-gray-300">
          <span class="text-xs">└</span>
        </div>
      </div>

      <CollapsibleTrigger class="p-0.5 rounded hover:bg-gray-200 transition-colors shrink-0">
        <ChevronDown v-if="isExpanded && hasChildren" class="w-3.5 h-3.5 text-gray-500" />
        <ChevronRight v-else class="w-3.5 h-3.5 text-gray-500" />
      </CollapsibleTrigger>

      <div class="flex flex-col gap-0.5 shrink-0">
        <div class="flex items-center gap-1">
          <Input :model-value="variable.name" placeholder="变量名称" maxlength="20" :class="cn('h-7 text-xs w-28', (isDuplicate || isInvalidName) && 'ring-1 ring-red-300 border-red-300')" @input="updateName" />
          <span class="text-xs text-gray-400 w-8">{{ variable.name?.length || 0 }}/20</span>
        </div>
        <span v-if="isDuplicate" class="text-xs text-red-500">变量名已存在</span>
        <span v-if="isInvalidName" class="text-xs text-red-500">{{ getNameError() }}</span>
      </div>

      <Select :model-value="variable.type" @update:model-value="updateType">
        <SelectTrigger class="w-24 h-7 text-xs shrink-0">
          <SelectValue placeholder="类型" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem v-for="option in TYPE_SELECT_OPTIONS" :key="option.value" :value="option.value">
            {{ option.label }}
          </SelectItem>
        </SelectContent>
      </Select>

      <div class="flex items-center gap-1 shrink-0">
        <button
          type="button"
          :class="cn('flex h-7 w-7 items-center justify-center rounded-md border shrink-0', variable.isFixedValue ? 'bg-blue-50 border-blue-300 text-blue-600' : 'bg-transparent border-input text-muted-foreground')"
          :title="variable.isFixedValue ? '切换到节点属性' : '切换到固定值'"
          @click="toggleValueType"
        >
          <Edit v-if="variable.isFixedValue" class="w-3.5 h-3.5" />
          <Link v-else class="w-3.5 h-3.5" />
        </button>

        <Input v-if="variable.isFixedValue" :model-value="variable.fixedValue || ''" placeholder="输入固定值" class="h-7 text-xs w-32" @input="updateFixedValue" />

        <template v-else>
          <TooltipProvider v-if="shouldDisableValueSource">
            <Tooltip>
              <TooltipTrigger as-child>
                <button
                  type="button"
                  disabled
                  class="flex h-7 items-center gap-1 whitespace-nowrap rounded-md border px-2 text-xs shrink-0 cursor-not-allowed opacity-50 border-input bg-transparent text-muted-foreground"
                >
                  <span class="truncate max-w-20">已添加子节点</span>
                </button>
              </TooltipTrigger>
              <TooltipContent side="top" align="center">
                <p>已添加子节点，不再支持输入</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <Popover v-else v-model:open="isOpen">
            <PopoverTrigger as-child>
              <button
                type="button"
                :class="
                  cn(
                    'flex h-7 items-center gap-1 whitespace-nowrap rounded-md border px-2 text-xs shrink-0',
                    'hover:bg-accent hover:text-accent-foreground',
                    'focus:outline-none focus:ring-1 focus:ring-ring',
                    hasValueSource ? 'border-blue-300 bg-blue-50/50 text-blue-700' : 'border-input bg-transparent text-muted-foreground'
                  )
                "
              >
                <Link v-if="hasValueSource" class="w-3 h-3" />
                <span class="truncate max-w-20">{{ valueSourceDisplay }}</span>
                <div class="flex items-center gap-1 shrink-0">
                  <button v-if="hasValueSource" type="button" class="hover:bg-blue-100 rounded p-0.5" title="取消链接" @click.stop="clearValueSource">
                    <Unlink class="w-3 h-3" />
                  </button>
                  <ChevronDown class="w-3 h-3 opacity-50" />
                </div>
              </button>
            </PopoverTrigger>
            <PopoverContent class="w-64 p-0" align="start">
              <div class="p-2">
                <div v-if="activePath.length > 0" class="flex items-center gap-1 px-2 py-1.5 text-sm text-muted-foreground border-b mb-2 cursor-pointer hover:bg-accent rounded" @click="goBack">
                  <ChevronRight class="w-4 h-4 rotate-180" />
                  <span>返回上一级</span>
                </div>

                <div class="max-h-48 overflow-y-auto">
                  <div v-for="option in currentLevelOptions" :key="option.value" :class="cn('flex items-center justify-between px-2 py-1.5 text-sm rounded cursor-pointer', 'hover:bg-accent hover:text-accent-foreground')">
                    <div class="flex items-center gap-2 flex-1 min-w-0" @click="selectOption(option)">
                      <span class="truncate">{{ option.label }}</span>
                      <span v-if="option.dataType" :class="cn('text-xs px-1.5 py-0.5 rounded shrink-0', getTypeColor(option.dataType))">
                        {{ getTypeLabel(option.dataType) }}
                      </span>
                    </div>
                    <button v-if="option.children && option.children.length > 0" type="button" class="p-0.5 hover:bg-accent rounded shrink-0" title="展开子属性" @click.stop="handleOptionClick(option)">
                      <ChevronRight class="w-4 h-4 opacity-50" />
                    </button>
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </template>
      </div>

      <button type="button" class="p-1 rounded hover:bg-blue-100 text-gray-400 hover:text-blue-500 transition-colors shrink-0" title="添加子属性" @click="addChild">
        <Plus class="w-3.5 h-3.5" />
      </button>

      <button type="button" class="p-1 rounded hover:bg-red-100 text-gray-400 hover:text-red-500 transition-colors shrink-0 opacity-0 group-hover:opacity-100 mr-1" @click="emit('delete')">
        <X class="w-3.5 h-3.5" />
      </button>
    </div>

    <CollapsibleContent>
      <OutputVariableItem v-for="(child, index) in variable.children" :key="child.id" :variable="child" :depth="depth + 1" :upstream-nodes="upstreamNodes" :duplicate-variable-ids="duplicateVariableIds" @update="updatedChild => updateChild(index, updatedChild)" @delete="deleteChild(index)" />
    </CollapsibleContent>
  </Collapsible>

  <div v-else class="variable-item">
    <div :style="indentStyle" class="flex items-center gap-1.5 py-1.5 border-b border-gray-100 hover:bg-gray-50/50 transition-colors group">
      <div v-if="depth > 0" class="flex items-center">
        <div class="w-4 h-4 flex items-center justify-center text-gray-300">
          <span class="text-xs">└</span>
        </div>
      </div>

      <div class="w-4"></div>

      <div class="flex flex-col gap-0.5 shrink-0">
        <div class="flex items-center gap-1">
          <Input :model-value="variable.name" placeholder="变量名称" maxlength="20" :class="cn('h-7 text-xs w-28', (isDuplicate || isInvalidName) && 'ring-1 ring-red-300 border-red-300')" @input="updateName" />
          <span class="text-xs text-gray-400 w-8">{{ variable.name?.length || 0 }}/20</span>
        </div>
        <span v-if="isDuplicate" class="text-xs text-red-500">变量名已存在</span>
        <span v-if="isInvalidName" class="text-xs text-red-500">{{ getNameError() }}</span>
      </div>

      <Select :model-value="variable.type" @update:model-value="updateType">
        <SelectTrigger class="w-24 h-7 text-xs shrink-0">
          <SelectValue placeholder="类型" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem v-for="option in TYPE_SELECT_OPTIONS" :key="option.value" :value="option.value">
            {{ option.label }}
          </SelectItem>
        </SelectContent>
      </Select>

      <div class="flex items-center gap-1 shrink-0">
        <button
          type="button"
          :class="cn('flex h-7 w-7 items-center justify-center rounded-md border shrink-0', variable.isFixedValue ? 'bg-blue-50 border-blue-300 text-blue-600' : 'bg-transparent border-input text-muted-foreground')"
          :title="variable.isFixedValue ? '切换到节点属性' : '切换到固定值'"
          @click="toggleValueType"
        >
          <Edit v-if="variable.isFixedValue" class="w-3.5 h-3.5" />
          <Link v-else class="w-3.5 h-3.5" />
        </button>

        <Input v-if="variable.isFixedValue" :model-value="variable.fixedValue || ''" placeholder="输入固定值" class="h-7 text-xs w-32" @input="updateFixedValue" />

        <Popover v-else v-model:open="isOpen">
          <PopoverTrigger as-child>
            <button
              type="button"
              :class="
                cn(
                  'flex h-7 items-center gap-1 whitespace-nowrap rounded-md border px-2 text-xs shrink-0',
                  'hover:bg-accent hover:text-accent-foreground',
                  'focus:outline-none focus:ring-1 focus:ring-ring',
                  hasValueSource ? 'border-blue-300 bg-blue-50/50 text-blue-700' : 'border-input bg-transparent text-muted-foreground'
                )
              "
            >
              <Link v-if="hasValueSource" class="w-3 h-3" />
              <span class="truncate max-w-20">{{ valueSourceDisplay }}</span>
              <div class="flex items-center gap-1 shrink-0">
                <button v-if="hasValueSource" type="button" class="hover:bg-blue-100 rounded p-0.5" title="取消链接" @click.stop="clearValueSource">
                  <Unlink class="w-3 h-3" />
                </button>
                <ChevronDown class="w-3 h-3 opacity-50" />
              </div>
            </button>
          </PopoverTrigger>
          <PopoverContent class="w-64 p-0" align="start">
            <div class="p-2">
              <div v-if="activePath.length > 0" class="flex items-center gap-1 px-2 py-1.5 text-sm text-muted-foreground border-b mb-2 cursor-pointer hover:bg-accent rounded" @click="goBack">
                <ChevronRight class="w-4 h-4 rotate-180" />
                <span>返回上一级</span>
              </div>

              <div class="max-h-48 overflow-y-auto">
                <div v-for="option in currentLevelOptions" :key="option.value" :class="cn('flex items-center justify-between px-2 py-1.5 text-sm rounded cursor-pointer', 'hover:bg-accent hover:text-accent-foreground')">
                  <div class="flex items-center gap-2 flex-1 min-w-0" @click="selectOption(option)">
                    <span class="truncate">{{ option.label }}</span>
                    <span v-if="option.dataType" :class="cn('text-xs px-1.5 py-0.5 rounded shrink-0', getTypeColor(option.dataType))">
                      {{ getTypeLabel(option.dataType) }}
                    </span>
                  </div>
                  <button v-if="option.children && option.children.length > 0" type="button" class="p-0.5 hover:bg-accent rounded shrink-0" title="展开子属性" @click.stop="handleOptionClick(option)">
                    <ChevronRight class="w-4 h-4 opacity-50" />
                  </button>
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <button type="button" class="p-1 rounded hover:bg-red-100 text-gray-400 hover:text-red-500 transition-colors shrink-0 opacity-0 group-hover:opacity-100 mr-1" @click="emit('delete')">
        <X class="w-3.5 h-3.5" />
      </button>
    </div>
  </div>
</template>
