# 修复执行日志inputType与inputData不匹配问题

## 问题分析

当前代码中 `inputType` 的计算与实际记录的 `inputData` 不一致：

**当前代码** (第359行)：
```typescript
const inputType = typeof context.inputData  // 基于 context.inputData 计算
```

**实际记录的数据** (第370行)：
```typescript
inputData: allInputData.length > 0 ? allInputData : context.inputData
```

**问题**：
- `inputType` 基于 `context.inputData` 计算（可能是 `string`）
- 但实际记录的 `inputData` 是 `allInputData`（数组，类型应该是 `object`）
- 导致 `inputType` 与 `inputData` 的实际类型不匹配

**用户示例**：
```json
{
  "inputType": "string",  // 错误：基于 context.inputData
  "inputData": [          // 实际：数组类型
    { "URL": { "开始节点.path属性": "1" } },
    { "鉴权-Header-Authorization": { "开始节点.token属性": "token" } }
  ]
}
```

## 解决方案

修改 `inputType` 的计算逻辑，基于实际记录的 `inputData` 来计算类型：

```typescript
const actualInputData = allInputData.length > 0 ? allInputData : context.inputData
const inputType = typeof actualInputData
```

## 实现步骤

### 步骤1：修改 inputType 计算逻辑
在 `httpRequestNode.ts` 中：
1. 先计算 `actualInputData`
2. 再基于 `actualInputData` 计算 `inputType`
3. 在日志记录中使用 `actualInputData`

### 步骤2：运行测试验证
