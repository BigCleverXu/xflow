# 前端日志迁移至后端系统 Spec

## Why
当前工作流执行日志存储在前端（sessionStorage/IndexedDB），存在数据丢失风险、无法跨设备查看、占用客户端资源等问题。需要将日志管理功能完整迁移至后端，实现集中式日志存储，确保日志数据的安全性和可访问性。

## What Changes
- **BREAKING**: 移除前端日志持久化机制（sessionStorage/IndexedDB存储）
- 前端节点执行器日志改为实时发送至后端API
- 后端节点执行器集成日志持久化服务
- 前端日志Store改为从后端API获取数据
- 支持两种工作流触发方式的日志采集：用户点击运行按钮、API接口调用

## Impact
- Affected specs: 日志管理、工作流执行
- Affected code:
  - `src/nodes/executors/nodes/*.ts` - 前端节点执行器
  - `src/nodes/executors/utils/helpers.ts` - 日志工具函数
  - `src/stores/log.ts` - 前端日志Store
  - `src/stores/logStorage.ts` - 前端日志存储适配器
  - `backend/src/modules/workflow/executors/nodes/*.ts` - 后端节点执行器
  - `backend/src/modules/workflow-execution-log/*` - 后端日志服务

## ADDED Requirements

### Requirement: 后端日志持久化
系统 SHALL 将所有工作流执行日志通过后端进行持久化存储。

#### Scenario: 节点执行日志记录
- **WHEN** 任意节点（start-node, end-node, http-node, condition-node, switch-node, delay-node）执行完成
- **THEN** 系统应将节点执行日志发送至后端API并持久化存储

#### Scenario: 日志内容格式保持
- **WHEN** 日志被记录到后端
- **THEN** 日志内容、格式应与原前端日志完全一致，包括：
  - level: 日志级别（DEBUG/INFO/WARNING/ERROR/FATAL）
  - message: 日志消息
  - details: 包含nodeId, nodeType, executionStatus, startTime, duration, inputData, outputData, traceId等字段

### Requirement: 前端日志存储清理
系统 SHALL 移除前端本地日志存储机制。

#### Scenario: 禁用前端持久化存储
- **WHEN** 系统初始化
- **THEN** 不再使用sessionStorage、localStorage、IndexedDB存储日志数据

#### Scenario: 日志查询从后端获取
- **WHEN** 用户查看日志或系统需要日志数据
- **THEN** 系统应从后端API获取日志数据

### Requirement: 双触发方式支持
系统 SHALL 支持两种工作流触发方式的日志采集。

#### Scenario: 用户点击运行按钮触发
- **WHEN** 用户在前端点击运行按钮执行工作流
- **THEN** 所有节点执行日志应发送至后端并持久化

#### Scenario: API接口调用触发
- **WHEN** 外部系统通过API接口触发工作流执行
- **THEN** 后端执行器应将日志直接持久化到数据库

## MODIFIED Requirements

### Requirement: 前端节点执行器日志处理
前端节点执行器 SHALL 收集日志数据并通过API发送至后端，而非本地存储。

**原实现**:
```typescript
const logStore = getLogStore()
logStore.execution('INFO', message, details, duration)
```

**新实现**:
```typescript
// 收集日志数据，在工作流执行完成后批量发送
logs.push({ level: 'info', message, details, duration })
```

### Requirement: 后端节点执行器日志处理
后端节点执行器 SHALL 使用WorkflowExecutionLogService持久化日志。

**原实现**:
```typescript
console.log('[NodeName]', message, details)
```

**新实现**:
```typescript
await this.logService.create(executionId, {
  logLevel: 'INFO',
  message,
  nodeId: context.nodeId,
  nodeType: context.nodeType,
  metadata: details
})
```

## REMOVED Requirements

### Requirement: 前端日志持久化存储
**Reason**: 日志数据迁移至后端集中存储，前端不再需要本地持久化
**Migration**: 
- 移除 `HybridStorageAdapter` 中的IndexedDB存储逻辑
- 移除 `useLogStore` 中的sessionStorage持久化配置
- 日志查询改为调用后端API
