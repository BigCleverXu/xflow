# 修复时间戳计算 NaN 错误 Spec

## Why
在将时间字段从 datetime 改为 17 位时间戳字符串后，`workflow.service.ts` 中的 `logNodeExecution` 函数仍使用 `new Date(timestamp).getTime()` 计算时间差，但 17 位时间戳格式（如 `20260309123456789`）无法被 `new Date()` 正确解析，导致返回 `Invalid Date`，进而产生 `NaN` 值写入数据库，引发 "Unknown column 'NaN' in 'field list'" 错误。

## What Changes
- 修改 `workflow.service.ts` 中 `logNodeExecution` 函数的时间差计算逻辑
- 使用 `fromTimestamp17` 工具函数将 17 位时间戳转换为 Date 对象后再计算
- 同样修复 `executeWithProgress` 方法中相同的问题

## Impact
- Affected specs: 工作流执行
- Affected code:
  - `backend/src/modules/workflow/workflow.service.ts` - 第 543-544 行、559-560 行、1139-1140 行、1155-1156 行

## ADDED Requirements

### Requirement: 时间戳差值计算
系统 SHALL 正确计算 17 位时间戳的时间差值。

#### Scenario: 计算节点执行耗时
- **WHEN** 系统计算节点执行耗时
- **THEN** 应先将 17 位时间戳字符串转换为 Date 对象
- **AND** 使用 Date 对象的 `getTime()` 方法计算毫秒差值

## MODIFIED Requirements

### Requirement: logNodeExecution 函数时间计算
`logNodeExecution` 函数 SHALL 正确处理 17 位时间戳格式的时间差计算。

**原实现**:
```typescript
duration:
  endTime && startTime
    ? new Date(endTime).getTime() - new Date(startTime).getTime()
    : undefined,
```

**新实现**:
```typescript
duration:
  endTime && startTime
    ? this.parseTimestamp17(endTime).getTime() - this.parseTimestamp17(startTime).getTime()
    : undefined,
```

## REMOVED Requirements
无移除的需求。
