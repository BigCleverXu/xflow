# 鉴权参数编辑器增强计划

## 问题分析

### 问题1：无法选择鉴权参数位置（query/header）
当前 `AuthParamsEditor.vue` 组件只能将参数添加到请求头（Header），没有提供选择参数位置的选项。用户需要能够选择将鉴权参数添加到 Header 还是 Query 参数中。

### 问题2：Bearer类型无法组合固定值和变量引用
当前 `ValueSourceSelector.vue` 组件只支持单一值来源（固定值或变量引用），无法实现类似 `Bearer {{nodeId.token}}` 这样的组合值。用户需要能够在固定值中嵌入变量引用。

## 解决方案

### 方案1：添加参数位置选择
在 `AuthParamMapping` 类型中添加 `location` 字段，支持选择 `header` 或 `query`。

### 方案2：支持模板字符串
修改值输入方式，支持在固定值中使用 `{{nodeId.fieldPath}}` 语法嵌入变量引用，实现固定前缀 + 变量值的组合。

## 实现步骤

### 步骤1：更新类型定义
**文件**: `src/types/model/node.ts`

修改 `AuthParamMapping` 接口：
```typescript
export interface AuthParamMapping {
  id: string
  key: string
  location: 'header' | 'query'  // 新增：参数位置
  valueType: 'node' | 'fixed'
  sourceNodeId?: string
  sourceFieldPath?: string
  fixedValue?: string  // 支持 {{nodeId.field}} 模板语法
}
```

### 步骤2：更新 AuthParamsEditor.vue 组件
**文件**: `src/components/AuthParamsEditor.vue`

1. 添加参数位置选择列（Header/Query 下拉选择）
2. 更新表格列：位置 | Header键名 | 值 | 操作
3. 默认位置为 `header`

### 步骤3：创建支持模板的值输入组件
**文件**: `src/components/TemplateValueInput.vue`（新建）

功能：
- 支持输入固定文本
- 支持在文本中插入 `{{nodeId.fieldPath}}` 变量引用
- 提供变量选择器，方便插入变量
- 实时预览解析后的值

或者简化方案：
- 在固定值输入框旁边添加"插入变量"按钮
- 点击后弹出变量选择器，选择后自动插入 `{{nodeId.fieldPath}}`

### 步骤4：更新 httpRequestNode.ts 执行逻辑
**文件**: `src/nodes/executors/nodes/httpRequestNode.ts`

1. 根据 `location` 字段决定参数添加到 headers 还是 query
2. 解析 `fixedValue` 中的 `{{nodeId.fieldPath}}` 模板语法

### 步骤5：更新 ValueSourceSelector.vue（可选增强）
**文件**: `src/components/ValueSourceSelector.vue`

在固定值模式下，支持输入模板字符串，并提供变量插入功能。

## 详细实现

### AuthParamsEditor.vue 表格结构调整

| 位置 | Header键名 | 值 | 操作 |
|------|-----------|-----|------|
| [Header ▼] | Authorization | [固定值: Bearer {{node.token}}] | [删除] |
| [Query ▼] | access_token | [变量引用: node.token] | [删除] |

### 模板字符串解析逻辑

```typescript
// 解析模板字符串
const resolveTemplate = (template: string, executionStore: any): string => {
  const regex = /\{\{([^}]+)\}\}/g
  return template.replace(regex, (match, ref) => {
    const [nodeId, ...propertyParts] = ref.trim().split('.')
    const propertyPath = propertyParts.join('.')
    const nodeOutput = executionStore.getNodeOutput(nodeId)
    if (nodeOutput !== undefined) {
      const value = propertyPath ? getNestedValue(nodeOutput, propertyPath) : nodeOutput
      return String(value)
    }
    return match
  })
}
```

## 验证标准

1. 用户可以为每个鉴权参数选择位置（Header 或 Query）
2. 用户可以在固定值中输入 `Bearer {{nodeId.token}}` 这样的组合值
3. 执行时正确解析模板字符串
4. 参数根据位置正确添加到 headers 或 query
