# 服务端项目文件清理与测试完善 Spec

## Why
项目存在冗余文件和未使用的资源，同时测试覆盖率不足。需要进行清理以提高代码质量和可维护性，并完善单元测试以确保系统稳定性。

## What Changes
- 清理 `config` 目录中的冗余数据库配置（保留实际使用的配置）
- 删除 `common/entities/base.entity.ts` 未使用的文件
- 删除 `common/interfaces/response.interface.ts` 未使用的文件
- 为所有接口（Controller）编写单元测试
- 为所有节点执行器（Node Executor）编写单元测试
- 验证系统功能完整性

## Impact
- Affected specs: 文件清理、测试覆盖
- Affected code: 
  - `backend/src/config/` - 数据库配置文件
  - `backend/src/common/` - 公共模块
  - `backend/src/modules/*/` - 各模块测试文件

## ADDED Requirements

### Requirement: 数据库配置文件清理
系统 SHALL 保留项目实际使用的数据库配置文件，移除冗余配置。

#### Scenario: 保留必要配置
- **WHEN** 检查 config 目录
- **THEN** 保留 `data-source.ts`（TypeORM CLI 迁移使用）和 `database.config.ts`（NestJS 应用配置）

#### Scenario: 配置文件用途明确
- **WHEN** 执行数据库迁移命令
- **THEN** 使用 `data-source.ts` 配置
- **WHEN** 应用启动时
- **THEN** 使用 `database.config.ts` 配置

### Requirement: 未使用文件清理
系统 SHALL 移除项目中未被引用的冗余文件。

#### Scenario: 清理未使用的实体基类
- **WHEN** 检查 `common/entities/base.entity.ts`
- **THEN** 发现未被任何模块引用，可安全删除

#### Scenario: 清理未使用的接口定义
- **WHEN** 检查 `common/interfaces/response.interface.ts`
- **THEN** 发现未被任何模块引用，可安全删除

#### Scenario: 保留被使用的公共模块
- **WHEN** 检查 `common/dto/pagination.dto.ts`
- **THEN** 被 workflow-execution-log 模块使用，保留
- **WHEN** 检查 `common/interceptors/transform.interceptor.ts`
- **THEN** 被 main.ts 使用，保留

### Requirement: 备份机制
系统 SHALL 在删除文件前进行备份，确保可恢复。

#### Scenario: 创建备份目录
- **WHEN** 执行删除操作前
- **THEN** 在项目根目录创建 `.backup` 目录
- **AND** 将待删除文件复制到备份目录

### Requirement: Controller 单元测试
系统 SHALL 为所有 Controller 编写完整的单元测试。

#### Scenario: WorkflowController 测试
- **WHEN** 运行 workflow.controller.spec.ts
- **THEN** 覆盖所有 API 端点的测试用例

#### Scenario: WorkflowExecutionController 测试
- **WHEN** 运行 workflow-execution.controller.spec.ts
- **THEN** 覆盖执行相关 API 端点的测试用例

#### Scenario: WorkflowVersionController 测试
- **WHEN** 运行 workflow-version.controller.spec.ts
- **THEN** 覆盖版本管理 API 端点的测试用例

#### Scenario: WorkflowSnapshotController 测试
- **WHEN** 运行 workflow-snapshot.controller.spec.ts
- **THEN** 覆盖快照管理 API 端点的测试用例

#### Scenario: WorkflowNodeController 测试
- **WHEN** 运行 workflow-node.controller.spec.ts
- **THEN** 覆盖节点管理 API 端点的测试用例

#### Scenario: WorkflowExecutionLogController 测试
- **WHEN** 运行 workflow-execution-log.controller.spec.ts
- **THEN** 覆盖执行日志 API 端点的测试用例

#### Scenario: WorkflowStatusHistoryController 测试
- **WHEN** 运行 workflow-status-history.controller.spec.ts
- **THEN** 覆盖状态历史 API 端点的测试用例

### Requirement: Node Executor 单元测试
系统 SHALL 为所有节点执行器编写完整的单元测试。

#### Scenario: ConditionNodeExecutor 测试
- **WHEN** 运行 condition-node.executor.spec.ts
- **THEN** 覆盖条件判断节点的测试用例

#### Scenario: HttpNodeExecutor 测试
- **WHEN** 运行 http-node.executor.spec.ts
- **THEN** 覆盖 HTTP 请求节点的测试用例

#### Scenario: StartNodeExecutor 测试
- **WHEN** 运行 start-node.executor.spec.ts
- **THEN** 覆盖开始节点的测试用例

#### Scenario: SwitchNodeExecutor 测试
- **WHEN** 运行 switch-node.executor.spec.ts
- **THEN** 覆盖分支节点的测试用例

### Requirement: 测试覆盖率
系统 SHALL 确保测试覆盖率达到项目要求。

#### Scenario: 运行测试
- **WHEN** 执行 `pnpm run test:cov`
- **THEN** 总体覆盖率达到 80% 以上
- **AND** 关键功能覆盖率达到 100%

### Requirement: 系统功能验证
系统 SHALL 在清理和测试完成后验证功能完整性。

#### Scenario: 构建验证
- **WHEN** 执行 `pnpm run build`
- **THEN** 构建成功无错误

#### Scenario: 测试验证
- **WHEN** 执行 `pnpm run test`
- **THEN** 所有测试通过

#### Scenario: 代码检查
- **WHEN** 执行 `pnpm run lint`
- **THEN** 无 lint 错误

## MODIFIED Requirements
无

## REMOVED Requirements
无
