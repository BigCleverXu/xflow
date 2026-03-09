# 修复后端启动类型问题计划

## 问题分析

在将时间字段从 `datetime` 改为 17 位时间戳字符串后，后端存在以下类型错误：

| 文件 | 行号 | 错误描述 |
|------|------|----------|
| `workflow-execution.service.spec.ts` | 73 | `createdAt` 类型不匹配（实体是 Date，测试用了 string） |
| `workflow-execution.service.ts` | 368 | `getTime()` 方法不存在于 string 类型 |
| `workflow-execution.service.ts` | 379 | `endTime` 类型不匹配 |
| `workflow.controller.ts` | 203, 204, 241, 242 | `toISOString()` 方法不存在于 string 类型 |

## 修复步骤

### Step 1: 修复 `workflow-execution.service.spec.ts`
- 将 `createdAt` 字段从 string 改回 Date 类型（因为 `createdAt` 保持 datetime 格式不变）

### Step 2: 修复 `workflow-execution.service.ts`
- 修改 `calculateDuration` 方法，使用 `fromTimestamp17` 将时间戳转换为 Date 后再计算差值
- 修改 `endTime` 赋值逻辑，确保类型正确

### Step 3: 修复 `workflow.controller.ts`
- 移除 `toISOString()` 调用，因为 `startTime` 和 `endTime` 已经是 string 类型
- 直接返回时间戳字符串

## 受影响的文件
1. `backend/src/modules/workflow-execution/workflow-execution.service.spec.ts`
2. `backend/src/modules/workflow-execution/workflow-execution.service.ts`
3. `backend/src/modules/workflow/workflow.controller.ts`
