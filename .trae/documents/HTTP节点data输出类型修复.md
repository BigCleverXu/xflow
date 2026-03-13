# HTTP 请求节点 data 输出类型修复计划

## 问题分析

### 当前状态
- **HTTP 节点前端定义** (`src/nodes/http/index.ts`):
  - `getDefaultOutputDataType()` 返回 `DataType.OBJECT`
  - `getOutputProperties()` 中 data 输出类型定义为 `DataType.STRING`
  
- **HTTP 节点执行器** (`backend/src/modules/workflow/executors/nodes/http-node.executor.ts`):
  - 返回的 `result` 对象结构:
    ```javascript
    {
      status: response.status,
      statusText: response.statusText,
      headers: headersObj,
      data: responseData,  // 可能是对象或字符串
      duration: logger.getDuration()
    }
    ```

### 问题根因
- 后端执行器返回的 `data` 字段保持原始响应格式（可能是对象或字符串）
- 前端期望 `data` 输出为字符串类型
- 实际传递给下游节点的是整个 result 对象（OBJECT 类型），而不是 data 字段

## 修复方案

### 步骤 1: 修改后端 HTTP 节点执行器
**文件**: `backend/src/modules/workflow/executors/nodes/http-node.executor.ts`

修改返回结果，将 `data` 字段转换为字符串类型：

```typescript
// 修改前
const result = {
  status: response.status,
  statusText: response.statusText,
  headers: headersObj,
  data: responseData,
  duration: logger.getDuration(),
};

// 修改后
const result = {
  status: response.status,
  statusText: response.statusText,
  headers: headersObj,
  data: typeof responseData === 'object' ? JSON.stringify(responseData) : responseData,
  duration: logger.getDuration(),
};
```

### 步骤 2: 修改前端 HTTP 节点默认输出类型（可选）
**文件**: `src/nodes/http/index.ts`

根据 getOutputProperties 中 data 的类型定义，可以将默认输出类型保持为 OBJECT（因为整个 result 对象仍然是一个对象），但如果用户希望整个输出为字符串，可以考虑：

- 方案 A: 保持现状（输出为对象，但 data 字段内容为字符串）
- 方案 B: 将整个输出改为字符串类型

根据用户描述"目标需要为字符串类型"，建议采用方案 A，因为：
1. 保持向后兼容（其他字段如 status, headers 仍可用）
2. data 字段内容已经是字符串格式，可以直接使用

## 预期效果

修复后：
- HTTP 节点的 `data` 输出字段内容为字符串格式
- 下游节点可以正确获取字符串类型的响应数据
