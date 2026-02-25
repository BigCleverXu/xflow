# 日志记录系统重构 Spec

## Why
现有的日志系统功能较为基础，存在以下问题：
- 日志级别不完整（缺少 FATAL 级别）
- 缺乏日志分类管理机制
- 持久化存储能力有限（仅 sessionStorage，最大1000条）
- 没有日志轮转与归档策略
- 缺少日志导出与分析功能
- 性能监控与日志系统分离，缺乏统一管理

需要一个功能完善、性能优异的日志记录系统来支持工作流执行过程的全面追踪和问题诊断。

## What Changes
- 扩展日志级别系统，新增 FATAL 级别
- 实现日志分类管理（系统日志、执行日志、性能日志、审计日志）
- 构建分层持久化存储架构（内存缓存 + IndexedDB 长期存储）
- 实现日志轮转与归档策略
- 提供日志查询、过滤、导出与分析功能
- 统一性能监控与日志系统
- 确保日志记录不影响系统核心性能（异步写入、批量处理）

## Impact
- Affected specs: 日志系统核心功能
- Affected code:
  - `src/stores/log.ts` - 日志状态存储
  - `src/types/model/log.d.ts` - 日志类型定义
  - `src/composables/useLogs.ts` - 日志组合式函数
  - `src/components/LogPanel.vue` - 日志面板组件
  - `src/components/LogDrawer.vue` - 日志抽屉组件
  - `src/utils/performanceMonitor.ts` - 性能监控工具
  - `src/nodes/executors/index.ts` - 节点执行器

## ADDED Requirements

### Requirement: 多级别日志记录
系统 SHALL 支持五个日志级别：DEBUG、INFO、WARN、ERROR、FATAL，每个级别具有不同的严重程度和处理方式。

#### Scenario: 日志级别记录
- **WHEN** 调用日志记录方法时
- **THEN** 系统根据日志级别进行分类存储和显示

#### Scenario: FATAL 级别处理
- **WHEN** 记录 FATAL 级别日志时
- **THEN** 系统立即触发告警并标记为关键问题

### Requirement: 日志分类管理
系统 SHALL 支持日志分类管理，包括系统日志、执行日志、性能日志、审计日志四种类型。

#### Scenario: 日志分类存储
- **WHEN** 记录日志时指定分类
- **THEN** 系统将日志归类存储，便于后续检索

#### Scenario: 分类过滤查询
- **WHEN** 用户选择特定分类进行过滤
- **THEN** 系统仅显示该分类下的日志记录

### Requirement: 日志持久化存储
系统 SHALL 实现分层持久化存储架构，包括内存缓存层和 IndexedDB 长期存储层。

#### Scenario: 内存缓存
- **WHEN** 新日志产生时
- **THEN** 系统首先写入内存缓存，确保快速访问

#### Scenario: 持久化存储
- **WHEN** 内存缓存达到阈值或定时触发
- **THEN** 系统将日志批量写入 IndexedDB 进行持久化

#### Scenario: 数据恢复
- **WHEN** 应用重新加载时
- **THEN** 系统从 IndexedDB 恢复历史日志记录

### Requirement: 日志轮转与归档
系统 SHALL 实现日志轮转策略，支持基于时间和数量的轮转规则，并提供归档功能。

#### Scenario: 基于数量轮转
- **WHEN** 日志数量超过配置的最大值
- **THEN** 系统自动清理最旧的日志记录

#### Scenario: 基于时间轮转
- **WHEN** 日志超过配置的保留时间
- **THEN** 系统自动归档或删除过期日志

#### Scenario: 日志归档
- **WHEN** 触发归档操作时
- **THEN** 系统将日志打包为可下载的归档文件

### Requirement: 日志查询与分析
系统 SHALL 提供日志查询、过滤、导出与分析功能。

#### Scenario: 多条件组合查询
- **WHEN** 用户设置多个过滤条件
- **THEN** 系统返回满足所有条件的日志记录

#### Scenario: 日志导出
- **WHEN** 用户请求导出日志
- **THEN** 系统生成 JSON 或 CSV 格式的日志文件供下载

#### Scenario: 日志统计分析
- **WHEN** 用户查看日志统计
- **THEN** 系统展示各级别日志数量、时间分布、节点执行统计等信息

### Requirement: 性能优化
系统 SHALL 确保日志记录不影响系统核心性能。

#### Scenario: 异步写入
- **WHEN** 记录日志时
- **THEN** 系统异步执行写入操作，不阻塞主线程

#### Scenario: 批量处理
- **WHEN** 日志写入频率较高时
- **THEN** 系统合并多次写入为批量操作

#### Scenario: 内存限制
- **WHEN** 内存缓存占用过高时
- **THEN** 系统自动触发清理或持久化操作

### Requirement: 日志配置管理
系统 SHALL 提供日志配置管理功能，支持动态调整日志级别、存储策略等参数。

#### Scenario: 配置持久化
- **WHEN** 用户修改日志配置
- **THEN** 系统保存配置并在下次启动时恢复

#### Scenario: 动态级别调整
- **WHEN** 用户调整日志级别阈值
- **THEN** 系统仅记录不低于该级别的日志

## MODIFIED Requirements

### Requirement: 日志类型定义扩展
原有 LogLevel 类型 SHALL 扩展为 `'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'FATAL'`，并新增 LogCategory 类型定义。

### Requirement: 日志存储重构
原有 log store SHALL 重构为支持分类存储、分层持久化的架构，保持向后兼容的 API 接口。

### Requirement: 性能监控集成
原有 performanceMonitor SHALL 与日志系统深度集成，性能数据作为独立的日志分类进行管理。

## REMOVED Requirements

### Requirement: 简单的 sessionStorage 持久化
**Reason**: sessionStorage 容量有限且生命周期短，无法满足长期存储需求
**Migration**: 迁移至 IndexedDB 存储，sessionStorage 作为临时缓存
