# 未使用数据库表修复 Spec

## Why
系统中存在 `workflow_node` 和 `workflow_status_history` 两个数据库表，虽然已定义实体、服务和控制器，但未被核心业务逻辑实际调用。这导致数据冗余、维护成本增加，且功能不完整。同时需要确认 `workflow_execution` 表的使用状态。

## What Changes
- 确认 `workflow_execution` 表正在被使用（在 workflow.service.ts 的 execute 方法中）
- 分析并确认 `workflow_node` 表与 `workflow_snapshot.definition` 的功能重叠
- 决定删除 `workflow_node` 表及相关代码（节点数据已存储在 snapshot.definition 中）
- 实现 `workflow_status_history` 表的实际使用，在工作流状态变更时记录历史
- 创建数据库迁移脚本删除 `workflow_node` 表
- 更新相关模块依赖

## Impact
- Affected specs: 工作流版本管理、状态历史追踪
- Affected code:
  - `backend/src/modules/workflow-node/` - 整个模块删除
  - `backend/src/modules/workflow-status-history/` - 增强使用
  - `backend/src/modules/workflow/workflow.service.ts` - 集成状态历史记录
  - `backend/src/modules/workflow-version/workflow-version.service.ts` - 集成状态历史记录
  - `backend/src/app.module.ts` - 移除 WorkflowNodeModule
  - `backend/src/migrations/` - 新增迁移脚本

## ADDED Requirements

### Requirement: 确认 workflow_execution 表使用状态
系统 SHALL 确认 workflow_execution 表的使用情况。

#### Scenario: 确认 workflow_execution 表正在使用
- **WHEN** 检查 workflow.service.ts 的 execute 方法
- **THEN** 发现 workflow_execution 表在执行工作流时被创建和更新
- **AND** workflow_execution 模块提供查询和管理执行记录的服务
- **AND** 无需对 workflow_execution 表进行任何修改

### Requirement: 删除冗余的 workflow_node 表
系统 SHALL 删除未被使用的 workflow_node 表及其相关代码。

#### Scenario: 确认 workflow_node 表未被使用
- **WHEN** 检查 workflow.service.ts 和 workflow-version.service.ts
- **THEN** 发现节点数据存储在 workflow_snapshot.definition JSON 字段中
- **AND** workflow_node 表未被任何核心业务逻辑引用

#### Scenario: 删除 workflow_node 模块
- **WHEN** 执行清理操作
- **THEN** 删除 `backend/src/modules/workflow-node/` 目录
- **AND** 从 app.module.ts 移除 WorkflowNodeModule 导入

#### Scenario: 创建迁移脚本删除表
- **WHEN** 创建数据库迁移
- **THEN** 生成迁移脚本删除 workflow_node 表及其索引和外键

### Requirement: 实现 workflow_status_history 表的使用
系统 SHALL 在工作流状态变更时自动记录状态历史。

#### Scenario: 发布工作流时记录状态历史
- **WHEN** 调用 workflow.service.ts 的 publish 方法
- **THEN** 创建 WorkflowStatusHistory 记录
- **AND** 记录 from_status、to_status、changed_by_id、changed_by_name

#### Scenario: 发布版本时记录状态历史
- **WHEN** 调用 workflow-version.service.ts 的 publishVersion 方法
- **THEN** 创建 WorkflowStatusHistory 记录

#### Scenario: 查询工作流状态历史
- **WHEN** 调用 GET /workflow-status-history/workflow/:workflowId
- **THEN** 返回该工作流的所有状态变更记录
- **AND** 按时间倒序排列

### Requirement: 集成 WorkflowStatusHistoryService
系统 SHALL 在 WorkflowModule 和 WorkflowVersionModule 中集成状态历史服务。

#### Scenario: WorkflowModule 导入状态历史模块
- **WHEN** 配置 WorkflowModule
- **THEN** 导入 WorkflowStatusHistoryModule
- **AND** 注入 WorkflowStatusHistoryService

#### Scenario: WorkflowVersionModule 导入状态历史模块
- **WHEN** 配置 WorkflowVersionModule
- **THEN** 导入 WorkflowStatusHistoryModule
- **AND** 注入 WorkflowStatusHistoryService

### Requirement: 数据库迁移安全
系统 SHALL 确保数据库迁移过程中数据安全。

#### Scenario: 迁移前备份
- **WHEN** 执行删除表的迁移
- **THEN** 确保无数据丢失风险（表未被使用）

#### Scenario: 迁移可回滚
- **WHEN** 需要回滚迁移
- **THEN** down 方法能够重新创建被删除的表

## MODIFIED Requirements
无

## REMOVED Requirements

### Requirement: workflow_node 模块
**Reason**: 节点数据已存储在 workflow_snapshot.definition JSON 字段中，workflow_node 表功能冗余且未被使用。
**Migration**: 删除表及相关代码，无需数据迁移。
