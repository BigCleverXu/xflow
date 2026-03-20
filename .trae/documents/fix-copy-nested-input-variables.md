# 修复复制全部入参 - 递归处理嵌套对象

## 问题分析

当前 `ExecutionInfoDialog.vue` 中的 `handleCopyInputVariables` 功能存在以下问题：

### 问题代码位置
- `generateMockValue` 函数（51-70行）：仅处理顶层类型，不处理 `children`
- `formattedInputVariables` 计算属性（73-81行）：不传递完整变量对象

### 问题示例

当入参结构为：
```json
{
  "name": "user",
  "type": "object",
  "children": [
    { "name": "name", "type": "string" },
    { "name": "profile", "type": "object", "children": [...] }
  ]
}
```

当前复制结果：
```json
{
  "inputData": {
    "user": {}
  }
}
```

期望复制结果：
```json
{
  "inputData": {
    "user": {
      "name": "mock_string_xxx",
      "profile": {
        "name": "mock_string_xxx",
        "age": 0
      }
    }
  }
}
```

---

## 修复方案

### 步骤 1: 修改 generateMockValue 函数

将函数签名从 `(type: DataType) => unknown` 改为 `(variable: InputVariable) => unknown`

递归处理逻辑：
1. 如果变量有 `children`，递归处理每个子项
2. 对于 OBJECT 类型，返回包含所有子属性的对象
3. 对于 ARRAY 类型，返回包含子元素结构的数组

### 步骤 2: 修改 formattedInputVariables

传递完整的 `variable` 对象给 `generateMockValue`，而非仅传递 `variable.type`

### 步骤 3: 构建测试

验证不同嵌套层级的复制结果是否正确

---

## 修改文件

`/Users/jackxu/Desktop/code/vue/workflow/src/components/logs-info/ExecutionInfoDialog.vue`

---

## 代码修改详情

### 修改前

```typescript
const generateMockValue = (type: DataType): unknown => {
  switch (type) {
    case DataType.STRING:
      return 'mock_string_' + Math.random().toString(36).substring(2, 10)
    case DataType.NUMBER:
      return 0
    case DataType.BOOLEAN:
      return true
    case DataType.OBJECT:
      return {}
    case DataType.ARRAY:
      return []
    // ...
  }
}

const formattedInputVariables = computed(() => {
  const inputData: Record<string, unknown> = {}
  props.inputVariables.forEach((variable) => {
    inputData[variable.name] = generateMockValue(variable.type)
  })
  return JSON.stringify({ inputData }, null, 2)
})
```

### 修改后

```typescript
const generateMockValue = (variable: InputVariable): unknown => {
  if (variable.children && variable.children.length > 0) {
    if (variable.type === DataType.ARRAY) {
      return variable.children.map((child) => generateMockValue(child))
    } else {
      const obj: Record<string, unknown> = {}
      variable.children.forEach((child) => {
        obj[child.name] = generateMockValue(child)
      })
      return obj
    }
  }

  switch (variable.type) {
    case DataType.STRING:
      return 'mock_string_' + Math.random().toString(36).substring(2, 10)
    case DataType.NUMBER:
      return 0
    case DataType.BOOLEAN:
      return true
    case DataType.OBJECT:
      return {}
    case DataType.ARRAY:
      return []
    // ...
  }
}

const formattedInputVariables = computed(() => {
  const inputData: Record<string, unknown> = {}
  props.inputVariables.forEach((variable) => {
    inputData[variable.name] = generateMockValue(variable)
  })
  return JSON.stringify({ inputData }, null, 2)
})
```

---

## 验证标准

1. 扁平参数复制正常
2. 单层嵌套对象复制正确
3. 多层嵌套对象复制正确
4. 数组类型复制正确
5. 前端构建通过