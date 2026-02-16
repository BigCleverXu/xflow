<script setup lang="ts">
  import type { InputVariable } from '@/types/model/node'
  import { DataType } from '@/types/model/node'
  import { Plus, X, ChevronDown, ChevronRight } from 'lucide-vue-next'
  import { computed, ref } from 'vue'
  import Button from './ui/button/Button.vue'
  import Input from './ui/input/Input.vue'
  import Select from './ui/select/Select.vue'
  import SelectContent from './ui/select/SelectContent.vue'
  import SelectItem from './ui/select/SelectItem.vue'
  import SelectTrigger from './ui/select/SelectTrigger.vue'
  import SelectValue from './ui/select/SelectValue.vue'

  /**
   * 输入变量项组件
   * 递归组件，用于显示单个变量项，支持嵌套对象类型
   */

  interface Props {
    /** 当前变量数据 */
    variable: InputVariable
    /** 当前嵌套深度（用于缩进） */
    depth?: number
  }

  const props = withDefaults(defineProps<Props>(), {
    depth: 0
  })

  const emit = defineEmits<{
    /** 更新变量数据 */
    (e: 'update', variable: InputVariable): void
    /** 删除变量 */
    (e: 'delete'): void
    /** 为 Object 类型添加子属性 */
    (e: 'addChild'): void
  }>()

  // 类型选项列表
  const typeOptions = [
    { value: DataType.STRING, label: 'String' },
    { value: DataType.NUMBER, label: 'Number' },
    { value: DataType.ARRAY, label: 'Array' },
    { value: DataType.OBJECT, label: 'Object' },
    { value: DataType.FILE, label: 'File' }
  ]

  // 是否为 Object 类型
  const isObjectType = computed(() => props.variable.type === DataType.OBJECT)

  // 是否有子属性
  const hasChildren = computed(() => props.variable.children && props.variable.children.length > 0)

  // 是否为根级别变量
  const isRootLevel = computed(() => props.depth === 0)

  // 展开/折叠状态
  const isExpanded = ref(true)

  // 切换展开/折叠状态
  const toggleExpanded = () => {
    isExpanded.value = !isExpanded.value
  }

  /**
   * 更新变量名称
   */
  const updateName = (event: Event) => {
    const target = event.target as HTMLInputElement
    emit('update', {
      ...props.variable,
      name: target.value
    })
  }

  /**
   * 更新变量类型
   */
  const updateType = (value: unknown) => {
    if (typeof value !== 'string') return
    const newType = value as DataType
    const updatedVariable: InputVariable = {
      ...props.variable,
      type: newType
    }
    // 如果切换到 Object 类型，初始化 children 数组
    if (newType === DataType.OBJECT && !props.variable.children) {
      updatedVariable.children = []
    }
    // 如果从 Object 类型切换到其他类型，清空 children
    if (newType !== DataType.OBJECT) {
      delete updatedVariable.children
    }
    emit('update', updatedVariable)
  }

  /**
   * 切换必填状态
   */
  const toggleRequired = () => {
    emit('update', {
      ...props.variable,
      required: !props.variable.required
    })
  }

  /**
   * 更新子属性
   */
  const updateChild = (index: number, child: InputVariable) => {
    const newChildren = [...(props.variable.children || [])]
    newChildren[index] = child
    emit('update', {
      ...props.variable,
      children: newChildren
    })
  }

  /**
   * 删除子属性
   */
  const deleteChild = (index: number) => {
    const newChildren = [...(props.variable.children || [])]
    newChildren.splice(index, 1)
    emit('update', {
      ...props.variable,
      children: newChildren
    })
  }

  /**
   * 添加子属性
   */
  const addChild = () => {
    emit('addChild')
  }
</script>

<template>
  <div class="variable-item">
    <!-- 变量卡片 -->
    <div :class="['bg-white border rounded-lg p-3 shadow-sm transition-all duration-200 hover:shadow-md', isRootLevel ? '' : 'ml-4 pl-3 border-l-2 border-blue-200 bg-gray-50/50']">
      <!-- 第一行：变量名称 + 操作按钮 -->
      <div class="flex items-center gap-2 mb-2">
        <!-- 折叠/展开按钮 -->
        <button v-if="isObjectType && hasChildren" type="button" class="p-1 rounded-md hover:bg-gray-100 transition-colors shrink-0" @click="toggleExpanded">
          <ChevronDown v-if="isExpanded" class="w-4 h-4 text-gray-500" />
          <ChevronRight v-else class="w-4 h-4 text-gray-500" />
        </button>
        <div v-else class="w-5"></div>

        <!-- 变量名称输入 -->
        <Input :model-value="variable.name" placeholder="变量名称" class="h-8 text-sm flex-1 transition-all duration-200" :class="{ 'ring-orange-200 ring-offset-2 ring-1': variable.required }" @input="updateName" />

        <!-- 删除按钮 -->
        <Button variant="ghost" size="icon-sm" class="shrink-0 text-muted-foreground hover:text-destructive transition-colors duration-200" @click="emit('delete')">
          <X class="w-4 h-4" />
        </Button>
      </div>

      <!-- 第二行：类型选择 + 必填标签 -->
      <div class="flex items-center gap-2">
        <Select :model-value="variable.type" @update:model-value="updateType">
          <SelectTrigger class="flex-1 h-8 text-sm">
            <SelectValue placeholder="类型" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="option in typeOptions" :key="option.value" :value="option.value">
              {{ option.label }}
            </SelectItem>
          </SelectContent>
        </Select>

        <!-- 必填/可选标签徽章 -->
        <button type="button" :class="['px-2 py-0.5 text-xs rounded-full transition-colors cursor-pointer shrink-0 font-medium', variable.required ? 'bg-orange-100 text-orange-600 hover:bg-orange-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200']" @click="toggleRequired">
          {{ variable.required ? '必填' : '可选' }}
        </button>
      </div>

      <!-- Object 类型的子属性 -->
      <template v-if="isObjectType">
        <!-- 添加子属性按钮 -->
        <div class="mt-3">
          <Button variant="ghost" size="sm" class="h-7 text-xs text-muted-foreground hover:text-primary transition-colors duration-200" @click="addChild">
            <Plus class="w-3 h-3 mr-1" />
            添加子属性
          </Button>
        </div>

        <!-- 递归渲染子属性 -->
        <div v-if="hasChildren && isExpanded" class="space-y-2 mt-2 animate-fade-in">
          <InputVariableItem
            v-for="(child, index) in variable.children"
            :key="child.id"
            :variable="child"
            :depth="depth + 1"
            @update="updatedChild => updateChild(index, updatedChild)"
            @delete="deleteChild(index)"
            @add-child="
              () => {
                const newChild: InputVariable = {
                  id: `var_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
                  name: '',
                  type: DataType.STRING,
                  required: false
                }
                const newChildren = [...(variable.children || []), newChild]
                emit('update', { ...variable, children: newChildren })
              }
            "
          />
        </div>
      </template>
    </div>
  </div>
</template>
