# 修复 workflow_node_execution_log 表缺失问题

## Why
工作流执行时报错 `Table 'workflow_db.workflow_node_execution_log' doesn't exist`。原因是代码中定义了 `WorkflowNodeExecutionLog` entity，但数据库迁移文件中没有创建对应的表。

## What Changes
- 在迁移文件 `1700000000000-CreateInitialTables.ts` 中添加 `workflow_node_execution_log` 表的创建语句
- 表结构需要与 `WorkflowNodeExecutionLog` entity 定义完全匹配

## Impact
- Affected code: `backend/src/migrations/1700000000000-CreateInitialTables.ts`
- Affected entity: `backend/src/modules/workflow-execution/entities/workflow-node-execution-log.entity.ts`

## ADDED Requirements

### Requirement: workflow_node_execution_log 表创建
迁移文件 SHALL 创建 `workflow_node_execution_log` 表，包含以下字段：

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | varchar(36) | PRIMARY KEY | UUID主键 |
| execution_id | varchar(36) | NOT NULL | 执行ID，外键关联 workflow_execution |
| node_id | varchar(100) | NOT NULL | 节点ID |
| node_type | varchar(50) | NOT NULL | 节点类型 |
| node_text | varchar(255) | NULLABLE | 节点名称 |
| status | enum('started', 'completed', 'error') | NOT NULL | 执行状态 |
| start_time | datetime | NOT NULL | 开始时间 |
| end_time | datetime | NULLABLE | 结束时间 |
| input_data | json | NULLABLE | 输入数据 |
| output_data | json | NULLABLE | 输出数据 |
| error_message | text | NULLABLE | 错误信息 |
| duration | int | NULLABLE | 执行时长(毫秒) |
| created_at | datetime | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 创建时间 |

#### Scenario: 表创建成功
- **WHEN** 执行数据库迁移
- **THEN** `workflow_node_execution_log` 表被创建，包含所有必要字段和索引

#### Scenario: 外键约束正确
- **WHEN** 删除 workflow_execution 记录
- **THEN** 关联的 workflow_node_execution_log 记录被级联删除

### Requirement: 索引创建
迁移文件 SHALL 为 `workflow_node_execution_log` 表创建以下索引：

| 索引名 | 字段 |
|--------|------|
| IDX_workflow_node_execution_log_execution_id | execution_id |
| IDX_workflow_node_execution_log_node_id | node_id |
| IDX_workflow_node_execution_log_status | status |
| IDX_workflow_node_execution_log_start_time | start_time |

### Requirement: 外键约束
迁移文件 SHALL 创建外键约束：
- `FK_workflow_node_execution_log_execution`: `execution_id` -> `workflow_execution.id`，ON DELETE CASCADE
