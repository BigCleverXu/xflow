# 数据库迁移与环境配置优化 Spec

## Why
当前数据库配置存在两个主要问题：
1. 数据库连接信息硬编码在 `database.config.ts` 中，且设置了 `synchronize: true` 和 `dropSchema: true`，导致每次重启服务都会重建数据库，数据无法持久化
2. 缺少创建表的初始迁移文件，且 package.json 中没有定义迁移命令

## What Changes
- 创建初始迁移文件，包含所有表的建表语句
- 将数据库配置从硬编码改为从 `.env` 文件读取
- 在 `package.json` 中添加数据库迁移相关命令
- 关闭 `synchronize` 和 `dropSchema` 选项，防止自动同步和删除表

## Impact
- Affected specs: 数据库配置、迁移管理
- Affected code: 
  - `backend/src/config/database.config.ts`
  - `backend/package.json`
  - `backend/.env` (新建)
  - `backend/src/migrations/` (新增初始迁移文件)

## ADDED Requirements

### Requirement: 数据库环境变量配置
系统 SHALL 从 `.env` 文件读取数据库连接配置，支持以下环境变量：
- `DB_HOST` - 数据库主机地址
- `DB_PORT` - 数据库端口
- `DB_USERNAME` - 数据库用户名
- `DB_PASSWORD` - 数据库密码
- `DB_DATABASE` - 数据库名称

#### Scenario: 应用启动时读取环境变量
- **WHEN** 应用启动时
- **THEN** 系统从 `.env` 文件读取数据库配置并建立连接

### Requirement: 数据库迁移命令
系统 SHALL 在 `package.json` 中提供以下迁移命令：
- `migration:generate` - 生成迁移文件
- `migration:run` - 执行迁移
- `migration:revert` - 回滚迁移

#### Scenario: 执行数据库迁移
- **WHEN** 开发者运行 `pnpm run migration:run`
- **THEN** 系统执行所有未执行的迁移文件

### Requirement: 初始表结构迁移
系统 SHALL 提供初始迁移文件，创建以下表：
- `workflow` - 工作流表
- `workflow_version` - 工作流版本表
- `workflow_node` - 工作流节点表
- `workflow_snapshot` - 工作流快照表
- `workflow_execution` - 工作流执行表
- `workflow_execution_log` - 工作流执行日志表
- `workflow_status_history` - 工作流状态历史表

#### Scenario: 首次部署时创建表结构
- **WHEN** 执行初始迁移
- **THEN** 系统创建所有必要的表结构和索引

## MODIFIED Requirements

### Requirement: 数据库同步配置
原有的 `synchronize: true` 和 `dropSchema: true` 配置 SHALL 被移除或设置为 `false`，以防止自动修改数据库结构。

## REMOVED Requirements
无
