# 优化结束节点对象类型属性的使用方式

## 需求分析

### 问题背景
当结束节点的变量类型为对象（OBJECT）且配置了子属性时，父级属性不应该再支持引用上级节点，因为子属性已经定义了具体的输出结构。

### 需求描述
1. 当对象类型变量添加了子属性后：
   - 禁用父级属性的值来源选择器（Popover）
   - 如果已经选择了上级节点，则清空 `sourceNodeId` 和 `sourceFieldPath`
   - 设置为只读状态
   - 添加 Tooltip 提示"已添加子节点，不再支持输入"

## 实现方案

### 修改文件
- `src/components/OutputVariableItem.vue`

### 具体修改

#### 1. 添加计算属性判断是否禁用值来源选择

```ts
const shouldDisableValueSource = computed(() => {
  return isObjectType.value && hasChildren.value
})
```

#### 2. 添加 watch 监听子属性变化，自动清空值来源

当添加子属性时，如果父级已经选择了值来源，需要自动清空：

```ts
import { watch } from 'vue'

watch(hasChildren, (newVal) => {
  if (newVal && (props.variable.sourceNodeId || props.variable.sourceFieldPath)) {
    clearValueSource()
  }
})
```

#### 3. 修改模板 - 对象类型变量的值来源选择器部分

将现有的 Popover 选择器替换为带 Tooltip 的只读显示：

```vue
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
    <!-- 现有的 Popover 内容 -->
  </Popover>
</template>
```

#### 4. 导入 Tooltip 组件

```ts
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
```

## 实施步骤

1. **添加计算属性** - `shouldDisableValueSource`
2. **添加 watch** - 监听 `hasChildren` 变化，自动清空值来源
3. **导入 Tooltip 组件** - 从 `@/components/ui/tooltip` 导入
4. **修改模板** - 对象类型变量区域（第一处，约第 283-342 行）
5. **运行测试** - 确保修改不影响现有功能

## 影响范围

- 仅影响 `OutputVariableItem.vue` 组件
- 仅影响对象类型变量且有子属性的情况
- 不影响非对象类型变量
- 不影响没有子属性的对象类型变量

## 测试验证

1. 添加子属性后，值来源选择器变为禁用状态
2. 已选择的值来源被自动清空
3. Tooltip 正确显示提示信息
4. 删除所有子属性后，值来源选择器恢复正常
