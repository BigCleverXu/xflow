# 日志侧边抽屉与时间记录修复 Spec

## Why
当前日志侧边抽屉的筛选功能使用前端静态筛选，当数据量大时性能较差且无法利用后端索引；日志时间记录使用日志创建时间而非节点实际执行时间，导致日志时间戳不准确，影响日志顺序的可读性。

## What Changes
- 前端日志筛选改为后端API筛选，支持按分类、级别等条件进行服务端过滤
- 后端日志API增加分类筛选参数支持
- 日志时间记录改为使用节点实际执行时间戳，确保时间准确性
- 前端日志Store增加后端筛选方法

## Impact
- Affected specs: 日志管理、工作流执行
- Affected code:
  - `src/components/LogPanel.vue` - 前端日志面板组件
  - `src/stores/log.ts` - 前端日志Store
  - `src/api/log.ts` - 前端日志API客户端
  - `backend/src/modules/workflow-execution-log/workflow-execution-log.controller.ts` - 后端日志控制器
  - `backend/src/modules/workflow-execution-log/workflow-execution-log.service.ts` - 后端日志服务
  - `backend/src/modules/workflow/workflow.service.ts` - 工作流执行服务

## ADDED Requirements

### Requirement: 后端日志分类筛选
系统 SHALL 支持通过后端API按分类筛选日志。

#### Scenario: 按分类筛选日志
- **WHEN** 用户选择日志分类筛选条件
- **THEN** 系统应调用后端API进行筛选，返回指定分类的日志

#### Scenario: 多条件组合筛选
- **WHEN** 用户同时选择级别和分类筛选条件
- **THEN** 系统应支持多条件组合筛选，返回同时满足所有条件的日志

### Requirement: 日志时间准确性
系统 SHALL 记录节点实际执行时间作为日志时间戳。

#### Scenario: 节点执行日志时间记录
- **WHEN** 节点执行完成并记录日志
- **THEN** 日志的logTime字段应为节点开始执行的时间，而非日志创建时间

#### Scenario: 日志时间顺序一致性
- **WHEN** 多个节点按顺序执行
- **THEN** 日志应按节点实际执行顺序排列，时间戳准确反映执行顺序

## MODIFIED Requirements

### Requirement: 前端日志筛选机制
前端日志筛选 SHALL 通过后端API实现，而非前端静态过滤。

**原实现**:
```typescript
const filteredLogs = computed(() => {
  let result = logs.value
  if (filter.value.category) {
    result = result.filter(log => log.category === filter.value.category)
  }
  // ... 其他前端筛选逻辑
  return result
})
```

**新实现**:
```typescript
// 筛选条件变化时调用后端API重新获取数据
const applyFilters = async () => {
  await fetchLogsByInstanceId(instanceId, {
    page: pagination.value.page,
    limit: pagination.value.limit,
    logLevel: filter.value.level,
    category: filter.value.category
  })
}
```

### Requirement: 后端日志API筛选参数
后端日志API SHALL 支持分类筛选参数。

**原实现**:
```typescript
// findByInstanceId 只支持 logLevel 筛选
async findByInstanceId(instanceId: string, query: { logLevel?: LogLevel })
```

**新实现**:
```typescript
// findByInstanceId 支持多条件筛选
async findByInstanceId(instanceId: string, query: {
  logLevel?: LogLevel;
  category?: LogCategory;
  startTime?: Date;
  endTime?: Date;
})
```

### Requirement: 日志时间戳记录
日志时间戳 SHALL 使用节点实际执行时间。

**原实现**:
```typescript
// 使用当前时间作为日志时间
logTime: createDto.logTime || new Date()
```

**新实现**:
```typescript
// 使用节点开始执行时间
logTime: createDto.logTime || createDto.startTime || new Date()
```

## REMOVED Requirements
无移除的需求。
