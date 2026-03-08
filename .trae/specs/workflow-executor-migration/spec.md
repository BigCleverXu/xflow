# 工作流执行逻辑后端迁移 Spec

## Why
当前工作流执行逻辑主要在前端实现（`useFlowExecutor.ts`），存在以下问题：
1. 前端执行无法保证执行环境的稳定性和安全性
2. 无法支持长时间运行的工作流
3. 无法实现真正的异步执行和进度跟踪
4. 前后端执行逻辑不一致，维护成本高

## What Changes
- 将前端 `useFlowExecutor.ts` 中的核心执行逻辑迁移到后端 `workflow.service.ts`
- 在后端实现完整的节点执行器，与前端执行器功能对齐
- 设计并实现工作流执行进度跟踪API
- 调整前端代码，通过HTTP请求调用后端执行接口
- 实现执行日志的详细记录和查询功能
- **BREAKING**: 前端本地执行模式将被移除，统一使用后端执行

## Impact
- Affected specs: 工作流执行引擎、节点执行器、执行日志
- Affected code:
  - 前端: `src/composables/useFlowExecutor.ts`, `src/nodes/executors/`, `src/api/workflow-execution.ts`
  - 后端: `backend/src/modules/workflow/workflow.service.ts`, `backend/src/modules/workflow/workflow.controller.ts`

## ADDED Requirements

### Requirement: 后端工作流执行引擎
系统 SHALL 在后端实现完整的工作流执行引擎，支持所有节点类型的执行。

#### Scenario: 执行HTTP请求节点
- **GIVEN** 工作流包含HTTP请求节点
- **AND** 节点配置了URL、方法、请求头、请求体
- **WHEN** 执行该节点
- **THEN** 发送HTTP请求并返回响应数据

#### Scenario: 执行条件判断节点
- **GIVEN** 工作流包含条件判断节点
- **AND** 节点配置了条件规则
- **WHEN** 执行该节点
- **THEN** 根据条件规则计算结果，返回true/false

#### Scenario: 执行开关节点
- **GIVEN** 工作流包含开关节点
- **AND** 节点配置了多个分支规则
- **WHEN** 执行该节点
- **THEN** 根据规则匹配结果，选择对应分支执行

#### Scenario: 执行延迟节点
- **GIVEN** 工作流包含延迟节点
- **AND** 节点配置了延迟时间和单位
- **WHEN** 执行该节点
- **THEN** 等待指定时间后继续执行

### Requirement: 执行进度跟踪
系统 SHALL 提供工作流执行进度的实时跟踪功能。

#### Scenario: 查询执行进度
- **GIVEN** 工作流正在执行中
- **WHEN** 前端轮询执行状态API
- **THEN** 返回当前执行节点、已完成节点数、总节点数、执行百分比

#### Scenario: 执行完成通知
- **GIVEN** 工作流执行完成
- **WHEN** 前端查询执行状态
- **THEN** 返回完成状态和执行结果

### Requirement: 执行日志记录
系统 SHALL 详细记录每个节点的执行日志。

#### Scenario: 记录节点执行日志
- **GIVEN** 节点开始执行
- **WHEN** 节点执行完成或失败
- **THEN** 记录节点ID、执行状态、开始时间、结束时间、输入数据、输出数据、错误信息

#### Scenario: 查询执行日志
- **GIVEN** 工作流执行完成
- **WHEN** 用户查询执行日志
- **THEN** 返回按时间排序的所有节点执行日志

### Requirement: 前端执行接口调用
前端 SHALL 通过HTTP请求调用后端执行接口，不再在本地执行工作流。

#### Scenario: 启动工作流执行
- **GIVEN** 用户点击执行按钮
- **WHEN** 前端调用后端执行API
- **THEN** 后端创建执行记录并开始执行

#### Scenario: 轮询执行状态
- **GIVEN** 工作流正在执行
- **WHEN** 前端定时查询执行状态
- **THEN** 更新UI显示当前执行进度

### Requirement: 错误处理和重试
系统 SHALL 提供完善的错误处理和节点重试机制。

#### Scenario: 节点执行失败重试
- **GIVEN** 节点配置了重试次数
- **WHEN** 节点执行失败
- **THEN** 按配置的重试次数和延迟进行重试

#### Scenario: 节点执行超时
- **GIVEN** 节点配置了超时时间
- **WHEN** 节点执行时间超过超时时间
- **THEN** 终止执行并标记为超时失败

## MODIFIED Requirements

### Requirement: execute方法增强
修改 `workflow.service.ts` 的 `execute` 方法，增加以下功能：
1. 支持所有节点类型的执行（与前端执行器对齐）
2. 记录详细的执行日志到数据库
3. 支持节点级别的重试和超时配置
4. 支持执行进度跟踪

### Requirement: 前端useFlowExecutor重构
修改前端 `useFlowExecutor.ts`：
1. 移除本地执行逻辑（`executeFlowLocal`）
2. 保留后端执行逻辑（`executeFlowBackend`）
3. 增强进度跟踪和状态显示功能

## REMOVED Requirements

### Requirement: 前端本地执行模式
**Reason**: 统一使用后端执行，确保执行环境一致性和安全性
**Migration**: 所有执行请求转发到后端API
