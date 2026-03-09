# 时间参数精度提升 Spec

## Why
当前系统中节点执行时间、开始时间及日志记录时间使用 datetime 格式存储，精度仅到秒级，无法满足高精度时间追踪和性能分析需求。需要将这些时间参数统一转换为17位时间戳格式（`YYYYMMDDHHmmssSSS`），提供毫秒级精度，便于精确计算执行耗时和问题排查。

## What Changes
- **BREAKING**: 将 `workflow_execution_log.logTime` 字段从 datetime 改为 17位时间戳字符串
- **BREAKING**: 将 `workflow_execution.startTime` 和 `endTime` 字段从 datetime 改为 17位时间戳字符串
- **BREAKING**: 将 `workflow_node_execution_log.startTime` 和 `endTime` 字段从 datetime 改为 17位时间戳字符串
- 新增时间戳转换工具函数（17位时间戳格式：`YYYYMMDDHHmmssSSS`）
- 更新前端时间显示组件，支持17位时间戳解析和格式化
- 更新后端实体定义、DTO 和相关服务逻辑
- 保持 `createdAt` 和 `updatedAt` 字段不变（继续使用 datetime 格式）

## Impact
- Affected specs: 工作流执行、日志管理、节点执行
- Affected code:
  - `backend/src/modules/workflow-execution-log/entities/workflow-execution-log.entity.ts` - 日志实体
  - `backend/src/modules/workflow-execution/entities/workflow-execution.entity.ts` - 执行实体
  - `backend/src/modules/workflow-execution/entities/workflow-node-execution-log.entity.ts` - 节点执行日志实体
  - `backend/src/modules/workflow-execution-log/dto/create-workflow-execution-log.dto.ts` - 创建日志DTO
  - `backend/src/modules/workflow-execution/dto/node-execution-log.dto.ts` - 节点执行日志DTO
  - `backend/src/modules/workflow-execution/dto/execution-progress.dto.ts` - 执行进度DTO
  - `src/utils/dateUtils.ts` - 前端时间工具函数
  - `src/components/LogPanel.vue` - 日志面板组件
  - `src/views/ExecutionDetail.vue` - 执行详情页面
  - `src/views/ExecutionList.vue` - 执行列表页面
  - 后端节点执行器相关文件

## ADDED Requirements

### Requirement: 17位时间戳格式
系统 SHALL 使用17位时间戳格式存储执行相关时间字段。

#### Scenario: 时间戳格式定义
- **WHEN** 系统记录执行时间
- **THEN** 时间戳格式应为 `YYYYMMDDHHmmssSSS`（年月日时分秒毫秒）
- **AND** 示例：`20260309123456789` 表示 2026年3月9日 12:34:56.789

#### Scenario: 时间戳精度
- **WHEN** 系统生成时间戳
- **THEN** 时间戳应精确到毫秒级
- **AND** 能够区分同一秒内的不同操作

### Requirement: 时间戳转换工具
系统 SHALL 提供时间戳转换工具函数。

#### Scenario: Date 转 17位时间戳
- **WHEN** 需要将 Date 对象转换为17位时间戳
- **THEN** 工具函数应返回格式化的17位字符串

#### Scenario: 17位时间戳转 Date
- **WHEN** 需要将17位时间戳转换为 Date 对象
- **THEN** 工具函数应正确解析时间戳并返回 Date 对象

#### Scenario: 17位时间戳格式化显示
- **WHEN** 需要将17位时间戳格式化为可读字符串
- **THEN** 工具函数应支持多种显示格式（如：`YYYY-MM-DD HH:mm:ss.SSS`）

### Requirement: 数据库迁移
系统 SHALL 提供数据库迁移脚本，将现有 datetime 数据转换为17位时间戳。

#### Scenario: 现有数据迁移
- **WHEN** 执行数据库迁移
- **THEN** 现有 datetime 格式的时间数据应正确转换为17位时间戳
- **AND** 转换过程不应丢失时间精度

## MODIFIED Requirements

### Requirement: 日志时间字段类型
日志时间字段 `logTime` SHALL 使用17位时间戳字符串类型存储。

**原实现**:
```typescript
@Column({
  type: 'datetime',
  nullable: false,
  default: () => 'CURRENT_TIMESTAMP',
  name: 'log_time',
})
logTime: Date;
```

**新实现**:
```typescript
@Column({
  type: 'varchar',
  length: 17,
  nullable: false,
  name: 'log_time',
})
logTime: string;
```

### Requirement: 工作流执行时间字段类型
工作流执行的 `startTime` 和 `endTime` 字段 SHALL 使用17位时间戳字符串类型存储。

**原实现**:
```typescript
@Column({ type: 'datetime', nullable: true, name: 'start_time' })
startTime: Date;

@Column({ type: 'datetime', nullable: true, name: 'end_time' })
endTime: Date;
```

**新实现**:
```typescript
@Column({ type: 'varchar', length: 17, nullable: true, name: 'start_time' })
startTime: string;

@Column({ type: 'varchar', length: 17, nullable: true, name: 'end_time' })
endTime: string;
```

### Requirement: 节点执行日志时间字段类型
节点执行日志的 `startTime` 和 `endTime` 字段 SHALL 使用17位时间戳字符串类型存储。

**原实现**:
```typescript
@Column({ type: 'datetime', nullable: false, name: 'start_time' })
startTime: Date;

@Column({ type: 'datetime', nullable: true, name: 'end_time' })
endTime: Date;
```

**新实现**:
```typescript
@Column({ type: 'varchar', length: 17, nullable: false, name: 'start_time' })
startTime: string;

@Column({ type: 'varchar', length: 17, nullable: true, name: 'end_time' })
endTime: string;
```

### Requirement: 创建时间和更新时间保持不变
`createdAt` 和 `updatedAt` 字段 SHALL 继续使用 datetime 格式。

**保持原实现**:
```typescript
@CreateDateColumn({ name: 'created_at' })
createdAt: Date;

@UpdateDateColumn({ name: 'updated_at' })
updatedAt: Date;
```

## REMOVED Requirements
无移除的需求。
