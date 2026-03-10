# 前端日志记录功能彻底移除 Spec

## Why
当前前端仍保留了日志收集、处理和发送的逻辑，包括节点执行器中的日志收集、日志Store、日志配置等。用户要求前端不再生成任何形式的日志输出，所有日志记录功能统一由后端负责实现和管理，前端仅作为日志的展示层。

## What Changes
- **BREAKING**: 移除前端节点执行器中的日志收集和生成逻辑
- **BREAKING**: 移除前端日志Store中的日志写入功能（保留从后端获取日志的只读功能）
- 移除日志配置文件和配置管理
- 移除日志存储适配器
- 移除日志过滤工具函数
- 移除性能监控中的日志记录功能
- 简化节点执行结果，移除logs字段
- 保留日志展示组件（LogPanel.vue）用于显示后端日志
- 保留日志API客户端用于从后端获取日志

## Impact
- Affected specs: 日志管理、工作流执行、节点执行器
- Affected code:
  - `src/nodes/executors/nodes/*.ts` - 所有节点执行器
  - `src/nodes/executors/utils/helpers.ts` - 日志工具函数
  - `src/stores/log.ts` - 日志Store
  - `src/stores/logStorage.ts` - 日志存储适配器
  - `src/config/logConfig.ts` - 日志配置
  - `src/utils/logFilterUtils.ts` - 日志过滤工具
  - `src/utils/performanceMonitor.ts` - 性能监控
  - `src/types/executor.ts` - 执行器类型定义
  - `src/api/log.ts` - 日志API客户端

## ADDED Requirements

### Requirement: 前端节点执行器不生成日志
前端节点执行器 SHALL 不再生成、收集或发送任何日志数据。

#### Scenario: 节点执行无日志输出
- **WHEN** 任意节点执行器执行
- **THEN** 执行结果中不包含logs字段，不调用任何日志相关函数

#### Scenario: 节点执行结果简化
- **WHEN** 节点执行完成
- **THEN** 返回的NodeExecutionResult仅包含success、outputData和可选的error字段

### Requirement: 前端日志Store只读化
前端日志Store SHALL 仅保留从后端获取日志的功能，移除所有日志写入功能。

#### Scenario: 日志Store只读
- **WHEN** 系统需要日志数据
- **THEN** 仅通过API从后端获取，不进行本地日志生成或存储

#### Scenario: 移除日志写入方法
- **WHEN** 日志Store初始化
- **THEN** 不包含addLog、debug、info、warning、error、fatal、system、execution、performance、audit等写入方法

## MODIFIED Requirements

### Requirement: 节点执行器返回结果
节点执行器 SHALL 返回简化的执行结果，不包含日志数据。

**原实现**:
```typescript
return createResult(true, outputData, logs)
```

**新实现**:
```typescript
return { success: true, outputData }
```

### Requirement: 日志展示组件
日志展示组件 SHALL 仅从后端API获取日志数据进行展示。

**原实现**:
- 从本地Store获取日志
- Store包含本地生成的日志

**新实现**:
- 仅从后端API获取日志
- Store仅作为后端日志的缓存层

## REMOVED Requirements

### Requirement: 前端日志生成功能
**Reason**: 日志记录功能统一由后端负责，前端不再生成日志
**Migration**: 
- 移除所有节点执行器中的logs数组声明和push操作
- 移除createResult函数中的logs参数
- 移除getLogStore函数

### Requirement: 前端日志配置管理
**Reason**: 前端不再需要日志配置
**Migration**: 
- 删除 `src/config/logConfig.ts` 文件
- 移除localStorage中的日志配置存储

### Requirement: 前端日志存储适配器
**Reason**: 前端不再本地存储日志
**Migration**: 
- 删除 `src/stores/logStorage.ts` 文件

### Requirement: 日志过滤工具函数
**Reason**: 前端不再生成日志详情，不需要过滤工具
**Migration**: 
- 删除 `src/utils/logFilterUtils.ts` 文件
- 移除节点执行器中对filterNodeIdFromInputData的调用

### Requirement: 性能监控日志记录
**Reason**: 性能监控不再记录日志到前端Store
**Migration**: 
- 移除performanceMonitor中的日志记录调用
- 保留性能数据收集功能（可选）
