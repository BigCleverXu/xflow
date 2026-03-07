# 修复列表加载失败问题

## 问题分析

### 现象
- 列表页面总是显示"加载失败"弹窗
- 但接口实际返回正常数据

### 根本原因

**前后端响应格式不匹配**：

1. **后端实际返回**（直接返回数据，无包装）：
```json
{
  "items": [...],
  "total": 1,
  "page": "1",
  "limit": "10",
  "totalPages": 1
}
```

2. **前端期望格式**（需要 `code`, `message`, `data` 包装）：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "items": [...],
    "total": 1,
    ...
  }
}
```

3. **前端代码问题**（[WorkflowList.vue:210-211](file:///Users/jackxu/Desktop/code/vue/workflow/src/views/WorkflowList.vue#L210-L211)）：
```typescript
workflows.value = response.data.items  // response.data 是 undefined
total.value = response.data.total       // 因为 response 没有 data 属性
```

由于后端直接返回数据对象，没有 `{ code, message, data }` 包装，导致 `response.data` 为 `undefined`，访问 `response.data.items` 时抛出错误，触发 catch 块显示"加载失败"。

## 解决方案

### 方案选择
在后端添加统一的响应拦截器，将所有接口返回包装为标准格式 `{ code, message, data }`。

这是最佳实践，可以：
- 统一所有接口的响应格式
- 便于前端统一处理错误
- 与前端类型定义 `ApiResponse<T>` 保持一致

## 实施步骤

### 步骤 1：创建响应转换拦截器
在 `backend/src/common/interceptors/` 创建 `transform.interceptor.ts`

### 步骤 2：注册全局拦截器
在 `backend/src/main.ts` 中注册拦截器

### 步骤 3：验证修复
运行项目，确认列表页面正常显示数据

## 涉及文件

| 文件 | 操作 |
|------|------|
| `backend/src/common/interceptors/transform.interceptor.ts` | 新建 |
| `backend/src/main.ts` | 修改 |
