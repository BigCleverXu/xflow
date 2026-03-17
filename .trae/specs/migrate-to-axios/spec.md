# 前端请求方式迁移至 Axios Spec

## Why

当前项目使用自定义的 `HttpClient` 类基于原生 `fetch` API 实现请求，存在以下问题：
- 缺乏请求取消机制的完整实现（重复请求、页面切换场景）
- 缺少全局加载状态管理
- 拦截器机制较为简单，扩展性不足
- 缺乏请求性能监控和优化能力

迁移至 axios 可以获得更成熟的请求管理能力、更好的拦截器机制、完善的请求取消功能，以及丰富的社区生态支持。

## What Changes

- **BREAKING**: 将 `HttpClient` 类替换为 axios 实例封装
- 统一封装 axios 实例，配置请求/响应拦截器
- 实现全局错误处理、请求头统一设置与响应数据格式化
- 建立标准化的 API 请求模块，保持现有业务领域划分
- 实现请求取消机制（重复请求取消、页面切换取消）
- 添加请求加载状态管理
- 统一错误提示处理
- 编写完整的单元测试

## Impact

- Affected specs: HTTP 请求模块、错误处理模块
- Affected code:
  - `src/api/client.ts` - 核心请求客户端
  - `src/api/*.ts` - 所有 API 模块
  - `src/utils/errorHandler.ts` - 错误处理工具
  - `tests/api/` - 新增测试文件

## ADDED Requirements

### Requirement: Axios 实例封装

系统 SHALL 提供统一的 axios 实例封装，支持以下功能：

#### Scenario: 创建 axios 实例
- **WHEN** 应用初始化时
- **THEN** 创建配置好的 axios 实例，包含 baseURL、timeout、默认请求头

#### Scenario: 请求拦截器
- **WHEN** 发起请求时
- **THEN** 自动添加 Authorization 请求头（如存在 token）
- **AND** 添加 Cache-Control 请求头
- **AND** 支持自定义请求拦截器扩展

#### Scenario: 响应拦截器
- **WHEN** 收到响应时
- **THEN** 自动解析响应数据
- **AND** 统一处理错误响应
- **AND** 将业务错误码转换为 ApiError

### Requirement: 请求取消机制

系统 SHALL 提供请求取消机制：

#### Scenario: 取消重复请求
- **WHEN** 相同请求在短时间内重复发起
- **THEN** 取消前一个未完成的请求
- **AND** 只保留最新请求

#### Scenario: 页面切换取消请求
- **WHEN** 组件卸载或路由切换时
- **THEN** 取消该页面相关的所有未完成请求

#### Scenario: 手动取消请求
- **WHEN** 调用取消方法时
- **THEN** 立即取消指定请求

### Requirement: 加载状态管理

系统 SHALL 提供请求加载状态管理：

#### Scenario: 全局加载状态
- **WHEN** 有请求正在进行时
- **THEN** 提供全局加载状态标识

#### Scenario: 请求级加载状态
- **WHEN** 单个请求正在进行时
- **THEN** 提供该请求的加载状态

### Requirement: 错误提示统一处理

系统 SHALL 统一处理错误提示：

#### Scenario: 网络错误
- **WHEN** 发生网络错误时
- **THEN** 显示网络错误提示

#### Scenario: 业务错误
- **WHEN** 业务逻辑返回错误时
- **THEN** 显示业务错误信息

#### Scenario: 超时错误
- **WHEN** 请求超时时
- **THEN** 显示超时提示

### Requirement: 单元测试

系统 SHALL 提供完整的单元测试覆盖：

#### Scenario: axios 实例测试
- **WHEN** 运行测试时
- **THEN** 验证 axios 实例配置正确

#### Scenario: 拦截器测试
- **WHEN** 运行测试时
- **THEN** 验证请求/响应拦截器行为正确

#### Scenario: 请求取消测试
- **WHEN** 运行测试时
- **THEN** 验证请求取消机制工作正常

#### Scenario: 错误处理测试
- **WHEN** 运行测试时
- **THEN** 验证各类错误处理正确

## MODIFIED Requirements

### Requirement: API 模块接口

现有 API 模块接口保持不变，内部实现迁移至 axios：

- `workflowApi` - 工作流相关请求
- `workflowVersionApi` - 工作流版本相关请求
- `workflowSnapshotApi` - 工作流快照相关请求
- `workflowExecutionApi` - 工作流执行相关请求
- `getLogsByExecution` - 执行日志查询
- `getLogsByInstanceId` - 实例日志查询

## REMOVED Requirements

### Requirement: 自定义 HttpClient 类

**Reason**: 迁移至 axios 后不再需要自定义 fetch 封装
**Migration**: 保留 `HttpClient` 类作为类型导出兼容，内部使用 axios 实现
