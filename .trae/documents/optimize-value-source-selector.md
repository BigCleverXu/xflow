# ValueSourceSelector组件优化计划

## 优化需求

### 1. 输入"{"时自动显示节点属性框
模仿 `UrlFieldSelector.vue` 的实现，当用户在固定值输入框中输入 `{` 或 `{{` 时，自动打开变量选择Popover。

**参考代码** (UrlFieldSelector.vue):
```typescript
const checkForTriggerChar = (value: string) => {
  if (value.endsWith('{') || value.endsWith('{{')) {
    isOpen.value = true
    activePath.value = []
  }
}

const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  const value = target.value
  emit('update:modelValue', value)
  checkForTriggerChar(value)
}
```

### 2. 显示节点中文名称预览
当前 `displayText` 在节点属性模式下已经显示 `节点名称.属性路径` 格式，但需要确保：
- 显示节点的中文标签（label）而非节点ID
- 格式：`节点中文名称.属性路径`

**当前实现已支持**，只需确认 `displayText` 计算属性正确使用 `node.label`。

### 3. 加号图标改为链接图标
将固定值模式下插入变量的按钮图标从 `Plus` 改为 `Link` 或 `Link2`。

**修改位置**：
```vue
<!-- 当前 -->
<Button ...>
  <Plus class="w-3.5 h-3.5" />
</Button>

<!-- 改为 -->
<Button ...>
  <Link2 class="w-3.5 h-3.5" />
</Button>
```

## 实现步骤

### 步骤1：添加输入触发逻辑
在 `ValueSourceSelector.vue` 中：
1. 添加 `checkForTriggerChar` 函数
2. 修改 `updateFixedValue` 函数，在更新值后检查触发字符
3. 当检测到 `{` 或 `{{` 时自动打开 `openVariablePopover`

### 步骤2：修改图标
将 `Plus` 图标改为 `Link2` 图标：
1. 更新 import 语句
2. 修改模板中的图标组件

### 步骤3：验证显示文本
确认 `displayText` 正确显示节点中文名称：
- 已有实现：`${node.label}.${sourceFieldPath}`
- 无需修改

## 验证标准

1. 在固定值输入框输入 `{` 时，自动打开变量选择Popover
2. 选择变量后，正确插入 `{{nodeId.fieldPath}}` 格式
3. 插入变量按钮显示链接图标而非加号
4. 节点属性模式下显示节点中文名称
