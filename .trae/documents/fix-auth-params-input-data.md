# 修复鉴权参数inputData未写入日志问题

## 问题分析

在 `httpRequestNode.ts` 中，鉴权参数（authParams）的处理逻辑在第231-252行，但 `allInputData` 是在第187行构建的，只包含了：
- `urlInputData`
- `headersInputData`
- `bodyParamsInputData`

鉴权参数的输入数据没有被添加到 `allInputData` 中，导致执行日志的 `inputData` 属性没有记录鉴权参数的输入信息。

## 解决方案

添加 `getAuthParamsInputData` 函数，类似于现有的 `getHeadersInputData` 和 `getBodyParamsInputData` 函数，用于收集鉴权参数的输入数据，并将其添加到 `allInputData` 中。

## 实现步骤

1. 在 `httpRequestNode.ts` 中添加 `getAuthParamsInputData` 函数
   - 处理固定值模式：记录固定值
   - 处理变量引用模式：记录节点属性引用
   - 支持模板字符串解析（固定值中嵌入变量引用）

2. 将 `getAuthParamsInputData()` 的结果添加到 `allInputData` 中

3. 运行 lint 检查和测试验证

## 代码修改

### 添加 getAuthParamsInputData 函数

```typescript
const getAuthParamsInputData = (): Array<Record<string, any>> => {
  const inputData: Array<Record<string, any>> = []

  if (authParams && Array.isArray(authParams)) {
    for (const param of authParams) {
      if (param.key) {
        const locationLabel = param.location === 'query' ? 'Query' : 'Header'
        const outerKey = `鉴权-${locationLabel}-${param.key}`

        if (param.valueType === 'fixed') {
          // 检查固定值中是否有变量引用
          const regex = /\{\{([^}]+)\}\}/g
          const matches = [...param.fixedValue?.matchAll(regex) || []]

          if (matches.length > 0) {
            // 有变量引用，解析每个引用
            for (const match of matches) {
              const ref = match[1].trim()
              const [nodeId, ...propertyParts] = ref.split('.')
              const propertyPath = propertyParts.join('.')
              const nodeLabel = getNodeLabel(nodeId)
              const fieldPath = propertyPath || '全部输出'

              const nodeOutput = executionStore.getNodeOutput(nodeId)
              let actualValue: any = undefined
              if (nodeOutput !== undefined) {
                actualValue = propertyPath ? getNestedValue(nodeOutput, propertyPath) : nodeOutput
              }

              const innerKey = `${nodeLabel}的${fieldPath}属性`
              inputData.push({ [outerKey]: { [innerKey]: actualValue } })
            }
          } else {
            // 纯固定值
            inputData.push({ [outerKey]: { 固定值: param.fixedValue || '' } })
          }
        } else if (param.sourceNodeId) {
          const nodeLabel = getNodeLabel(param.sourceNodeId)
          const fieldPath = param.sourceFieldPath || '全部输出'

          const nodeOutput = executionStore.getNodeOutput(param.sourceNodeId)
          let actualValue: any = undefined
          if (nodeOutput !== undefined) {
            actualValue = param.sourceFieldPath ? getNestedValue(nodeOutput, param.sourceFieldPath) : nodeOutput
          }

          const innerKey = `${nodeLabel}的${fieldPath}属性`
          inputData.push({ [outerKey]: { [innerKey]: actualValue } })
        }
      }
    }
  }

  return inputData
}
```

### 修改 allInputData 构建

```typescript
const authParamsInputData = getAuthParamsInputData()
const allInputData = [...urlInputData, ...headersInputData, ...bodyParamsInputData, ...authParamsInputData]
```
