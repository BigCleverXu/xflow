# 工作流数据库管理系统 Spec

## Why
当前项目仅包含前端工作流编辑器，缺乏后端服务支持工作流的持久化存储、版本控制、状态跟踪和执行日志记录。需要构建一个完整的NestJS后端服务，使用MySQL数据库来管理工作流的全生命周期数据。

## What Changes
- 创建NestJS后端项目结构
- 设计并实现7个核心数据表
- 实现完整的CRUD API接口
- 支持高并发读写操作
- 实现测试驱动开发
- 输出API接口文档

## Impact
- 新增NestJS后端服务
- 新增MySQL数据库设计
- 前端可通过API进行工作流的完整生命周期管理

## ADDED Requirements

### Requirement: 工作流基础信息表 (workflow)
系统应提供工作流基础信息管理功能。

#### Scenario: 创建工作流
- **WHEN** 用户创建新工作流
- **THEN** 系统生成唯一标识符，记录名称、描述、创建人、创建时间，初始状态为草稿，版本号为1

#### Scenario: 更新工作流
- **WHEN** 用户更新工作流基本信息
- **THEN** 系统更新相应字段并记录更新时间

#### Scenario: 查询工作流列表
- **WHEN** 用户请求工作流列表
- **THEN** 系统返回分页的工作流列表，支持按状态、创建人筛选

### Requirement: 工作流版本表 (workflow_version)
系统应支持工作流版本管理。

#### Scenario: 创建新版本
- **WHEN** 用户发布或保存工作流新版本
- **THEN** 系统创建新版本记录，版本号递增，记录版本描述和创建人

#### Scenario: 版本回溯
- **WHEN** 用户选择回退到历史版本
- **THEN** 系统恢复该版本的完整定义

### Requirement: 工作流版本快照表 (workflow_snapshot)
系统应存储每个版本的完整快照。

#### Scenario: 保存快照
- **WHEN** 创建新版本时
- **THEN** 系统保存完整的流程定义JSON（节点、边、配置）

#### Scenario: 恢复快照
- **WHEN** 用户请求恢复历史版本
- **THEN** 系统从快照表读取完整定义并返回

### Requirement: 工作流节点表 (workflow_node)
系统应记录工作流节点信息。

#### Scenario: 保存节点
- **WHEN** 保存工作流版本时
- **THEN** 系统持久化所有节点信息（类型、名称、配置、顺序）

#### Scenario: 查询节点
- **WHEN** 用户请求工作流节点
- **THEN** 系统返回该版本的所有节点信息

### Requirement: 工作流执行实例表 (workflow_execution)
系统应记录工作流执行实例。

#### Scenario: 创建执行实例
- **WHEN** 工作流开始执行
- **THEN** 系统创建执行实例，记录执行版本、状态为执行中、开始时间

#### Scenario: 更新执行状态
- **WHEN** 执行完成或失败
- **THEN** 系统更新状态、结束时间、执行结果摘要

#### Scenario: 查询执行历史
- **WHEN** 用户请求执行历史
- **THEN** 系统返回分页的执行实例列表

### Requirement: 工作流执行日志表 (workflow_execution_log)
系统应详细记录执行过程日志。

#### Scenario: 记录执行日志
- **WHEN** 工作流执行过程中产生日志
- **THEN** 系统记录日志时间、级别、内容、涉及节点、操作人

#### Scenario: 查询执行日志
- **WHEN** 用户请求执行日志
- **THEN** 系统返回该执行实例的所有日志，支持按级别筛选

### Requirement: 工作流状态流转表 (workflow_status_history)
系统应记录状态变更历史。

#### Scenario: 记录状态变更
- **WHEN** 工作流状态发生变更
- **THEN** 系统记录变更前状态、变更后状态、变更时间、变更人、变更原因

#### Scenario: 查询状态历史
- **WHEN** 用户请求状态变更历史
- **THEN** 系统返回完整的状态流转记录

## 数据库表结构设计

### 1. workflow (工作流基础信息表)
| 字段名 | 数据类型 | 约束 | 说明 |
|--------|----------|------|------|
| id | VARCHAR(36) | PRIMARY KEY | UUID主键 |
| name | VARCHAR(255) | NOT NULL | 工作流名称 |
| description | TEXT | NULLABLE | 工作流描述 |
| status | ENUM | NOT NULL, DEFAULT 'draft' | 状态: draft/published/archived |
| current_version | INT | NOT NULL, DEFAULT 1 | 当前版本号 |
| creator_id | VARCHAR(36) | NOT NULL | 创建人ID |
| creator_name | VARCHAR(100) | NOT NULL | 创建人名称 |
| created_at | DATETIME | NOT NULL, DEFAULT CURRENT | 创建时间 |
| updated_at | DATETIME | NOT NULL, DEFAULT CURRENT | 更新时间 |
| deleted_at | DATETIME | NULLABLE | 软删除时间 |

索引: idx_status, idx_creator_id, idx_created_at

### 2. workflow_version (工作流版本表)
| 字段名 | 数据类型 | 约束 | 说明 |
|--------|----------|------|------|
| id | VARCHAR(36) | PRIMARY KEY | UUID主键 |
| workflow_id | VARCHAR(36) | NOT NULL, FK | 关联工作流ID |
| version_number | INT | NOT NULL | 版本号 |
| description | TEXT | NULLABLE | 版本描述 |
| creator_id | VARCHAR(36) | NOT NULL | 创建人ID |
| creator_name | VARCHAR(100) | NOT NULL | 创建人名称 |
| created_at | DATETIME | NOT NULL, DEFAULT CURRENT | 创建时间 |

索引: idx_workflow_id, idx_version_number
外键: workflow_id -> workflow.id

### 3. workflow_snapshot (工作流版本快照表)
| 字段名 | 数据类型 | 约束 | 说明 |
|--------|----------|------|------|
| id | VARCHAR(36) | PRIMARY KEY | UUID主键 |
| version_id | VARCHAR(36) | NOT NULL, FK, UNIQUE | 关联版本ID |
| workflow_id | VARCHAR(36) | NOT NULL, FK | 关联工作流ID |
| definition | JSON | NOT NULL | 工作流定义JSON |
| created_at | DATETIME | NOT NULL, DEFAULT CURRENT | 快照生成时间 |

索引: idx_version_id, idx_workflow_id
外键: version_id -> workflow_version.id, workflow_id -> workflow.id

### 4. workflow_node (工作流节点表)
| 字段名 | 数据类型 | 约束 | 说明 |
|--------|----------|------|------|
| id | VARCHAR(36) | PRIMARY KEY | UUID主键 |
| version_id | VARCHAR(36) | NOT NULL, FK | 关联版本ID |
| node_type | VARCHAR(50) | NOT NULL | 节点类型 |
| node_name | VARCHAR(255) | NOT NULL | 节点名称 |
| node_config | JSON | NULLABLE | 节点配置参数 |
| node_order | INT | NOT NULL | 节点顺序 |
| position_x | DECIMAL(10,2) | NOT NULL | X坐标 |
| position_y | DECIMAL(10,2) | NOT NULL | Y坐标 |
| created_at | DATETIME | NOT NULL, DEFAULT CURRENT | 创建时间 |

索引: idx_version_id, idx_node_type
外键: version_id -> workflow_version.id

### 5. workflow_execution (工作流执行实例表)
| 字段名 | 数据类型 | 约束 | 说明 |
|--------|----------|------|------|
| id | VARCHAR(36) | PRIMARY KEY | UUID主键 |
| workflow_id | VARCHAR(36) | NOT NULL, FK | 关联工作流ID |
| version_number | INT | NOT NULL | 执行版本号 |
| status | ENUM | NOT NULL, DEFAULT 'pending' | 状态: pending/running/completed/failed/cancelled |
| start_time | DATETIME | NULLABLE | 开始时间 |
| end_time | DATETIME | NULLABLE | 结束时间 |
| executor_id | VARCHAR(36) | NOT NULL | 执行人ID |
| executor_name | VARCHAR(100) | NOT NULL | 执行人名称 |
| result_summary | TEXT | NULLABLE | 执行结果摘要 |
| error_message | TEXT | NULLABLE | 错误信息 |
| created_at | DATETIME | NOT NULL, DEFAULT CURRENT | 创建时间 |

索引: idx_workflow_id, idx_status, idx_start_time
外键: workflow_id -> workflow.id

### 6. workflow_execution_log (工作流执行日志表)
| 字段名 | 数据类型 | 约束 | 说明 |
|--------|----------|------|------|
| id | VARCHAR(36) | PRIMARY KEY | UUID主键 |
| execution_id | VARCHAR(36) | NOT NULL, FK | 关联执行实例ID |
| log_time | DATETIME | NOT NULL, DEFAULT CURRENT | 日志时间 |
| log_level | ENUM | NOT NULL | 级别: DEBUG/INFO/WARN/ERROR/FATAL |
| message | TEXT | NOT NULL | 日志内容 |
| node_id | VARCHAR(36) | NULLABLE | 涉及节点ID |
| node_type | VARCHAR(50) | NULLABLE | 节点类型 |
| operator_id | VARCHAR(36) | NULLABLE | 操作人ID |
| metadata | JSON | NULLABLE | 额外元数据 |

索引: idx_execution_id, idx_log_level, idx_log_time
外键: execution_id -> workflow_execution.id

### 7. workflow_status_history (工作流状态流转表)
| 字段名 | 数据类型 | 约束 | 说明 |
|--------|----------|------|------|
| id | VARCHAR(36) | PRIMARY KEY | UUID主键 |
| workflow_id | VARCHAR(36) | NOT NULL, FK | 关联工作流ID |
| from_status | VARCHAR(50) | NULLABLE | 变更前状态 |
| to_status | VARCHAR(50) | NOT NULL | 变更后状态 |
| changed_at | DATETIME | NOT NULL, DEFAULT CURRENT | 变更时间 |
| changed_by_id | VARCHAR(36) | NOT NULL | 变更人ID |
| changed_by_name | VARCHAR(100) | NOT NULL | 变更人名称 |
| reason | TEXT | NULLABLE | 变更原因 |

索引: idx_workflow_id, idx_changed_at
外键: workflow_id -> workflow.id

## 技术要求
- 使用NestJS框架
- 使用MySQL数据库（连接: root/adminXu888）
- 使用TypeORM进行数据库操作
- 测试驱动开发，使用Jest
- 使用Swagger生成API文档
- 支持高并发写入（批量插入日志）
- 实现事务保证数据一致性
- 设计合理的索引策略
