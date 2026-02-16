<script setup lang="ts">
  import type { OutputProperty } from '@/types/model/node'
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
   * 输出属性项组件
   * 递归组件，用于显示单个属性项，支持嵌套对象类型
   */

  interface Props {
    /** 当前属性数据 */
    property: OutputProperty
    /** 当前嵌套深度（用于缩进） */
    depth?: number
  }

  const props = withDefaults(defineProps<Props>(), {
    depth: 0
  })

  const emit = defineEmits<{
    /** 更新属性数据 */
    (e: 'update', property: OutputProperty): void
    /** 删除属性 */
    (e: 'delete'): void
    /** 为 Object 类型添加子属性 */
    (e: 'addChild'): void
  }>()

  // 类型选项列表
  const typeOptions = [
    { value: DataType.STRING, label: 'String' },
    { value: DataType.NUMBER, label: 'Number' },
    { value: DataType.BOOLEAN, label: 'Boolean' },
    { value: DataType.ARRAY, label: 'Array' },
    { value: DataType.OBJECT, label: 'Object' },
    { value: DataType.ANY, label: 'Any' }
  ]

  // 是否为 Object 类型
  const isObjectType = computed(() => props.property.type === DataType.OBJECT)

  // 是否有子属性
  const hasChildren = computed(() => props.property.children && props.property.children.length > 0)

  // 是否为根级别属性
  const isRootLevel = computed(() => props.depth === 0)

  // 展开/折叠状态
  const isExpanded = ref(true)

  // 切换展开/折叠状态
  const toggleExpanded = () => {
    isExpanded.value = !isExpanded.value
  }

  /**
   * 更新属性名称
   */
  const updateName = (event: Event) => {
    const target = event.target as HTMLInputElement
    emit('update', {
      ...props.property,
      name: target.value
    })
  }

  /**
   * 更新属性类型
   */
  const updateType = (value: unknown) => {
    if (typeof value !== 'string') return
    const newType = value as DataType
    const updatedProperty: OutputProperty = {
      ...props.property,
      type: newType
    }
    // 如果切换到 Object 类型，初始化 children 数组
    if (newType === DataType.OBJECT && !props.property.children) {
      updatedProperty.children = []
    }
    // 如果从 Object 类型切换到其他类型，清空 children
    if (newType !== DataType.OBJECT) {
      delete updatedProperty.children
    }
    emit('update', updatedProperty)
  }

  /**
   * 切换必填状态
   */
  const toggleRequired = () => {
    emit('update', {
      ...props.property,
      required: !props.property.required
    })
  }

  /**
   * 更新子属性
   */
  const updateChild = (index: number, child: OutputProperty) => {
    const newChildren = [...(props.property.children || [])]
    newChildren[index] = child
    emit('update', {
      ...props.property,
      children: newChildren
    })
  }

  /**
   * 删除子属性
   */
  const deleteChild = (index: number) => {
    const newChildren = [...(props.property.children || [])]
    newChildren.splice(index, 1)
    emit('update', {
      ...props.property,
      children: newChildren
    })
  }

  /**
   * 生成唯一 ID
   */
  const generateId = (): string => {
    return `prop_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
  }

  /**
   * 添加子属性
   */
  const addChild = () => {
    emit('addChild')
  }
</script>

<template>
  <div class="property-item">
    <!-- 属性卡片 -->
    <div 
      :class="[
        'bg-white border rounded-lg p-3 shadow-sm transition-all duration-200 hover:shadow-md', 
        isRootLevel ? '' : 'ml-4 pl-3 border-l-2 border-green-200 bg-gray-50/50'
      ]"
    >
      <!-- 第一行：属性名称 + 操作按钮 -->
      <div class="flex items-center gap-2 mb-2">
        <!-- 折叠/展开按钮 -->
        <button 
          v-if="isObjectType && hasChildren" 
          type="button" 
          class="p-1 rounded-md hover:bg-gray-100 transition-colors shrink-0"
          @click="toggleExpanded"
        >
          <ChevronDown v-if="isExpanded" class="w-4 h-4 text-gray-500" />
          <ChevronRight v-else class="w-4 h-4 text-gray-500" />
        </button>
        <div v-else class="w-5"></div>
        
        <!-- 属性名称输入 -->
        <Input 
          :model-value="property.name" 
          placeholder="属性名称" 
          class="h-8 text-sm flex-1 transition-all duration-200"
          :class="{ 'ring-green-200 ring-offset-2 ring-1': property.required }"
          @input="updateName" 
        />
        
        <!-- 删除按钮 -->
        <Button 
          variant="ghost" 
          size="icon-sm" 
          class="shrink-0 text-muted-foreground hover:text-destructive transition-colors duration-200"
          @click="emit('delete')"
        >
          <X class="w-4 h-4" />
        </Button>
      </div>

      <!-- 第二行：类型选择 + 必填标签 -->
      <div class="flex items-center gap-2">
        <Select :model-value="property.type" @update:model-value="updateType">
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
        <button 
          type="button" 
          :class="[
            'px-2 py-0.5 text-xs rounded-full transition-colors cursor-pointer shrink-0 font-medium', 
            property.required 
              ? 'bg-green-100 text-green-600 hover:bg-green-200' 
              : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
          ]"
          @click="toggleRequired"
        >
          {{ property.required ? '必填' : '可选' }}
        </button>
      </div>

      <!-- Object 类型的子属性 -->
      <template v-if="isObjectType">
        <!-- 添加子属性按钮 -->
        <div class="mt-3">
          <Button 
            variant="ghost" 
            size="sm" 
            class="h-7 text-xs text-muted-foreground hover:text-primary transition-colors duration-200"
            @click="addChild"
          >
            <Plus class="w-3 h-3 mr-1" />
            添加子属性
          </Button>
        </div>

        <!-- 递归渲染子属性 -->
        <div 
          v-if="hasChildren && isExpanded" 
          class="space-y-2 mt-2 animate-fade-in"
        >
          <OutputPropertyItem
            v-for="(child, index) in property.children"
            :key="child.id"
            :property="child"
            :depth="depth + 1"
            @update="updatedChild => updateChild(index, updatedChild)"
            @delete="deleteChild(index)"
            @add-child="
              () => {
                const newChild: OutputProperty = {
                  id: generateId(),
                  name: '',
                  type: DataType.STRING,
                  required: false
                }
                const newChildren = [...(property.children || []), newChild]
                emit('update', { ...property, children: newChildren })
              }
            "
          />
        </div>
      </template>
    </div>
  </div>
</template>
