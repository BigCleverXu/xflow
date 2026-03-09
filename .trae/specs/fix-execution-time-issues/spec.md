# 修复节点执行时间记录问题 Spec

## Why
系统中存在三个关于节点执行时间的异常问题：1) 部分节点在执行完成后未正确记录执行时间，根本原因是日志记录回调函数未传递 `executionTime` 参数；2) 部分节点执行器中时间格式不一致，混用了 ISO 字符串和17位时间戳格式；3) 系统将未记录执行时间的节点默认值设为 `undefined` 或 `null`，可能导致数据分析偏差。这些问题影响了执行时间统计的准确性和一致性。

## What Changes
- 修改 `workflow.service.ts` 中的 `logExecution` 回调函数，正确传递 `executionTime` 参数
- 统一所有节点执行器中的时间格式，全部使用17位时间戳格式
- 优化 `executionTime` 默认值处理策略，区分"未执行完成"和"执行时间为0"两种情况
- 添加执行时间验证逻辑，确保记录的时间值合理

## Impact
- Affected specs: 工作流执行、日志记录
- Affected code:
  - `backend/src/modules/workflow/workflow.service.ts` - 日志记录回调函数
  - `backend/src/modules/workflow/executors/nodes/start-node.executor.ts` - 时间格式统一
  - `backend/src/modules/workflow/executors/nodes/http-node.executor.ts` - 时间格式统一
  - `backend/src/modules/workflow/executors/nodes/end-node.executor.ts` - 时间格式统一
  - `backend/src/modules/workflow/executors/nodes/condition-node.executor.ts` - 时间格式统一
  - `backend/src/modules/workflow/executors/nodes/delay-node.executor.ts` - 时间格式统一
  - `backend/src/modules/workflow/executors/nodes/switch-node.executor.ts` - 时间格式统一
  - `backend/src/modules/workflow-execution-log/entities/workflow-execution-log.entity.ts` - 默认值处理

## ADDED Requirements

### Requirement: 执行时间正确记录
系统 SHALL 在节点执行完成时正确记录执行时间到日志中。

#### Scenario: 节点执行完成记录执行时间
- **WHEN** 节点执行完成（状态为 COMPLETED 或 ERROR）
- **THEN** 系统计算从开始到结束的执行耗时
- **AND** 将执行耗时记录到日志的 `executionTime` 字段
- **AND** `executionTime` 值为毫秒级精度的正整数

#### Scenario: 节点开始执行不记录执行时间
- **WHEN** 节点开始执行（状态为 STARTED）
- **THEN** 日志的 `executionTime` 字段为 `null`（表示尚未完成）
- **AND** 不应设置为 0（避免与实际0毫秒执行时间混淆）

### Requirement: 时间格式统一
所有节点执行器中的时间字段 SHALL 统一使用17位时间戳格式。

#### Scenario: 节点执行器时间格式
- **WHEN** 节点执行器记录日志详情
- **THEN** `startTime` 字段使用17位时间戳格式（`YYYYMMDDHHmmssSSS`）
- **AND** 不使用 ISO 字符串格式（如 `2026-03-09T12:34:56.789Z`）

### Requirement: 执行时间默认值策略
系统 SHALL 对未记录执行时间的情况采用明确的默认值策略。

#### Scenario: 未完成节点的执行时间
- **WHEN** 节点尚未执行完成
- **THEN** `executionTime` 字段为 `null`
- **AND** 数据库字段允许 `null` 值

#### Scenario: 执行时间为0的节点
- **WHEN** 节点执行时间小于1毫秒
- **THEN** `executionTime` 字段为 0
- **AND** 与 `null` 值明确区分

### Requirement: 执行时间验证
系统 SHALL 验证记录的执行时间值的合理性。

#### Scenario: 执行时间非负验证
- **WHEN** 记录执行时间
- **THEN** 执行时间必须为非负数
- **AND** 如果计算结果为负数，记录警告日志并设置为 `null`

## MODIFIED Requirements

### Requirement: logExecution 回调函数
`logExecution` 回调函数 SHALL 正确传递 `executionTime` 参数。

**原实现**:
```typescript
logExecution: async (level, message, details, duration) => {
  const logLevelMap: Record<string, LogLevel> = {
    info: LogLevel.INFO,
    warning: LogLevel.WARN,
    error: LogLevel.ERROR,
    debug: LogLevel.DEBUG,
  };
  await logExecution(
    logLevelMap[level] || LogLevel.INFO,
    message,
    nodeId,
    nodeType,
    {
      ...details,
      nodeText,
      duration,
    },
    {
      logTime: nodeStartTime,
    },
  );
},
```

**新实现**:
```typescript
logExecution: async (level, message, details, duration) => {
  const logLevelMap: Record<string, LogLevel> = {
    info: LogLevel.INFO,
    warning: LogLevel.WARN,
    error: LogLevel.ERROR,
    debug: LogLevel.DEBUG,
  };
  await logExecution(
    logLevelMap[level] || LogLevel.INFO,
    message,
    nodeId,
    nodeType,
    {
      ...details,
      nodeText,
      duration,
    },
    {
      logTime: nodeStartTime,
      executionTime: duration,
    },
  );
},
```

### Requirement: start-node 执行器时间格式
start-node 执行器 SHALL 使用17位时间戳格式。

**原实现**:
```typescript
startTime: new Date(startTime).toISOString(),
```

**新实现**:
```typescript
startTime: toTimestamp17(new Date(startTime)),
```

### Requirement: http-node 执行器时间格式
http-node 执行器 SHALL 使用17位时间戳格式。

**原实现**:
```typescript
startTime: new Date(startTime).toISOString(),
```

**新实现**:
```typescript
startTime: toTimestamp17(new Date(startTime)),
```

## REMOVED Requirements
无移除的需求。
