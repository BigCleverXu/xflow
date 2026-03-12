# 执行日志记录功能重构 Spec

## Why
项目中各模块存在大量重复的日志记录代码，包括日志格式构建、级别处理、上下文信息收集等逻辑分散在多个节点执行器和服务中，导致代码冗余、维护困难、风格不一致。

## What Changes
- 创建统一的节点执行日志记录工具类 `NodeExecutionLogger`
- 创建统一的工作流执行日志记录工具类 `WorkflowExecutionLogger`
- 重构所有节点执行器中的日志记录代码
- 重构 `WorkflowService` 中的日志记录逻辑
- 统一异常处理中的日志记录方式
- 添加完整的单元测试

## Impact
- Affected specs: 工作流执行模块、节点执行器模块
- Affected code:
  - `backend/src/modules/workflow/executors/nodes/*.executor.ts` (6个文件)
  - `backend/src/modules/workflow/workflow.service.ts`
  - `backend/src/modules/workflow-execution/workflow-execution.processor.ts`
  - `backend/src/common/filters/all-exceptions.filter.ts`

## ADDED Requirements

### Requirement: 节点执行日志记录工具类
系统应提供统一的节点执行日志记录工具类 `NodeExecutionLogger`，用于封装节点执行过程中的日志记录逻辑。

#### Scenario: 创建日志记录器实例
- **WHEN** 节点执行开始时
- **THEN** 系统能够创建包含节点上下文信息的日志记录器实例

#### Scenario: 记录执行成功日志
- **WHEN** 节点执行成功完成
- **THEN** 系统自动记录包含节点ID、类型、执行状态、耗时、输入输出数据的日志

#### Scenario: 记录执行失败日志
- **WHEN** 节点执行失败
- **THEN** 系统自动记录包含错误信息的日志

#### Scenario: 记录调试日志
- **WHEN** 需要记录调试信息
- **THEN** 系统能够记录调试级别的日志

### Requirement: 工作流执行日志记录工具类
系统应提供统一的工作流执行日志记录工具类 `WorkflowExecutionLogger`，用于封装工作流执行过程中的日志记录逻辑。

#### Scenario: 记录工作流开始日志
- **WHEN** 工作流开始执行
- **THEN** 系统记录包含工作流ID、版本号、输入变量的日志

#### Scenario: 记录工作流完成日志
- **WHEN** 工作流执行完成
- **THEN** 系统记录包含执行结果、耗时、完成节点数的日志

#### Scenario: 记录工作流失败日志
- **WHEN** 工作流执行失败
- **THEN** 系统记录包含错误信息的日志

### Requirement: 日志记录器配置
日志记录工具类应支持可配置性。

#### Scenario: 配置日志级别
- **WHEN** 创建日志记录器时
- **THEN** 可以指定最低日志级别

#### Scenario: 配置是否记录详细数据
- **WHEN** 创建日志记录器时
- **THEN** 可以配置是否记录输入输出数据

### Requirement: 统一日志格式
所有日志记录应遵循统一的格式规范。

#### Scenario: 日志消息格式
- **WHEN** 记录日志时
- **THEN** 消息格式为 `{节点类型} {节点名称}: {操作描述} | {详细信息}`

#### Scenario: 日志详情格式
- **WHEN** 记录日志详情时
- **THEN** 详情包含 nodeId、nodeType、executionStatus、startTime、duration、inputData、outputData、traceId 等标准字段

## MODIFIED Requirements

### Requirement: 节点执行器日志记录
节点执行器应使用统一的日志记录工具类进行日志记录，而非直接操作日志数组。

#### Scenario: 使用日志记录器
- **WHEN** 节点执行器需要记录日志
- **THEN** 使用 `NodeExecutionLogger` 实例方法进行记录

### Requirement: 工作流服务日志记录
工作流服务应使用统一的日志记录工具类进行日志记录。

#### Scenario: 使用日志记录器
- **WHEN** 工作流服务需要记录日志
- **THEN** 使用 `WorkflowExecutionLogger` 实例方法进行记录

## REMOVED Requirements

### Requirement: 分散的日志记录逻辑
**Reason**: 已封装为统一的日志记录工具类
**Migration**: 将所有分散的日志记录代码替换为统一工具类调用
