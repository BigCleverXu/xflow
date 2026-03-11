# 问题修复计划

## 问题概述

用户报告了两个问题：
1. 执行实例列表执行时长显示 NaN
2. 执行详情执行日志没有显示具体的列表

## 问题分析

### 问题1：执行时长显示 NaN

**文件**: [src/views/ExecutionList.vue](file:///d:/self/test-node-red/src/views/ExecutionList.vue#L115-L133)

**原因**:
- `formatDuration` 函数使用 `new Date(execution.startTime)` 直接解析时间戳
- 后端返回的是17位时间戳格式（如 `20240101120000000`）
- JavaScript 的 `new Date()` 无法直接解析这种格式，返回 `Invalid Date`
- `getTime()` 返回 `NaN`，导致计算结果为 `NaN`

**代码位置**:
```typescript
const formatDuration = (execution: WorkflowExecution): string => {
  if (!execution.startTime) return '-'
  const start = new Date(execution.startTime).getTime()  // 问题在这里
  const end = execution.endTime ? new Date(execution.endTime).getTime() : Date.now()
  const durationMs = end - start
  // ...
}
```

### 问题2：执行日志没有显示具体的列表

**文件**: 
- [src/api/workflow-execution-log.ts](file:///d:/self/test-node-red/src/api/workflow-execution-log.ts)
- [src/views/ExecutionDetail.vue](file:///d:/self/test-node-red/src/views/ExecutionDetail.vue#L75-L88)

**原因**:
- 前端 API `listExecutionLogs` 期望返回类型为 `WorkflowExecutionLog[]`
- 后端实际返回的是分页对象 `{ items: WorkflowExecutionLog[], total, page, limit }`
- 前端直接将分页对象当作数组使用，导致无法正确渲染

**前端代码**:
```typescript
export function listExecutionLogs(executionId: string): Promise<ApiResponse<WorkflowExecutionLog[]>> {
  return apiClient.get<WorkflowExecutionLog[]>(`${BASE_PATH}/execution/${executionId}`)
}
```

**后端返回**:
```typescript
{
  items: WorkflowExecutionLog[],
  total: number,
  page: number,
  limit: number
}
```

## 修复方案

### 修复1：执行时长显示问题

**修改文件**: `src/views/ExecutionList.vue`

**修改内容**:
1. 导入 `fromTimestamp17` 函数
2. 修改 `formatDuration` 函数，使用 `fromTimestamp17` 解析17位时间戳

**修改后的代码**:
```typescript
import { formatTimestamp17, fromTimestamp17 } from '@/utils/dateUtils'

const formatDuration = (execution: WorkflowExecution): string => {
  if (!execution.startTime) return '-'
  try {
    const start = fromTimestamp17(execution.startTime).getTime()
    const end = execution.endTime ? fromTimestamp17(execution.endTime).getTime() : Date.now()
    const durationMs = end - start
    if (durationMs < 0 || isNaN(durationMs)) return '-'

    const seconds = Math.floor(durationMs / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)

    if (hours > 0) {
      return `${hours}小时${minutes % 60}分${seconds % 60}秒`
    } else if (minutes > 0) {
      return `${minutes}分${seconds % 60}秒`
    } else {
      return `${seconds}秒`
    }
  } catch {
    return '-'
  }
}
```

### 修复2：执行日志显示问题

**修改文件**: `src/api/workflow-execution-log.ts`

**修改内容**:
1. 定义分页响应类型
2. 修改返回类型为分页对象
3. 添加获取 items 的辅助函数（可选）

**修改后的代码**:
```typescript
import { apiClient } from '@/api'
import type { ApiResponse, WorkflowExecutionLog } from '@/types/api/index'

const BASE_PATH = '/workflow-execution-log'

export interface ExecutionLogsResponse {
  items: WorkflowExecutionLog[]
  total: number
  page: number
  limit: number
}

export function listExecutionLogs(executionId: string): Promise<ApiResponse<ExecutionLogsResponse>> {
  return apiClient.get<ExecutionLogsResponse>(`${BASE_PATH}/execution/${executionId}`)
}
```

**修改文件**: `src/views/ExecutionDetail.vue`

**修改内容**:
修改 `fetchLogs` 函数，从 `response.data.items` 获取日志数组

**修改后的代码**:
```typescript
const fetchLogs = async () => {
  logsLoading.value = true
  try {
    const response = await listExecutionLogs(executionId)
    if (response.code === 0) {
      logs.value = response.data.items  // 修改这里
    } else {
      toast.error(response.message || '获取执行日志失败')
    }
  } catch (error: any) {
    toast.error(error.message || '获取执行日志失败')
  } finally {
    logsLoading.value = false
  }
}
```

## 实施步骤

1. 修改 `src/views/ExecutionList.vue` - 修复执行时长显示
2. 修改 `src/api/workflow-execution-log.ts` - 修正API返回类型
3. 修改 `src/views/ExecutionDetail.vue` - 正确处理分页响应

## 验证方法

1. 启动开发服务器
2. 进入执行实例列表页面，检查执行时长是否正确显示
3. 进入执行详情页面，检查执行日志是否正确显示列表
