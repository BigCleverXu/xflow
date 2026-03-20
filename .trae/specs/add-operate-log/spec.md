# 操作日志记录功能规格

## Why
后端系统需要全面记录用户操作行为，以便于审计追踪、问题排查和业务分析。当前系统缺少统一的操作日志机制，需要通过AOP切面技术实现灵活的注解式日志记录。

## What Changes
- 新增 `@OperateLog` 自定义注解，支持在控制器方法上灵活标记
- 通过 AOP 切面拦截带有注解的接口方法，统一处理日志收集、格式化和存储
- 新增操作日志实体和服务，支持异步写入数据库
- 提供日志查询接口，支持按 IP、接口路径、时间范围等条件检索
- 实现超时控制和失败降级机制，确保不影响主业务流程

## Impact
- Affected specs: 后端控制器日志记录能力
- Affected code:
  - `backend/src/common/annotations/` - 新增注解目录
  - `backend/src/common/aspect/` - 新增 AOP 切面
  - `backend/src/modules/operate-log/` - 新增日志模块（实体、服务、控制器）
  - `backend/src/common/services/sanitization.service.ts` - 日志内容脱敏

## ADDED Requirements

### Requirement: 操作日志注解
系统 SHALL 提供 `@OperateLog` 注解，支持自定义操作描述和模块名称。

#### Scenario: 基本使用
- **WHEN** 开发者在控制器方法上添加 `@OperateLog` 注解
- **THEN** 该方法被调用时自动记录操作日志

### Requirement: 日志内容完整性
日志记录 SHALL 包含以下信息：
- 操作用户的 IP 地址
- 被调用的接口路径及 HTTP 方法
- 操作描述
- 请求参数摘要（脱敏处理）
- 返回结果摘要
- 操作时间戳
- 操作结果状态（成功/失败）
- 操作模块

#### Scenario: 记录成功操作
- **WHEN** 用户成功调用带有 `@OperateLog` 注解的接口
- **THEN** 系统记录完整日志，包含成功状态和返回结果摘要

#### Scenario: 记录失败操作
- **WHEN** 用户调用带有 `@OperateLog` 注解的接口时发生异常
- **THEN** 系统记录错误状态和异常信息

### Requirement: 异步日志存储
日志写入 SHALL 采用异步方式，确保不影响主业务流程性能。

#### Scenario: 异步写入
- **WHEN** 操作日志触发记录
- **THEN** 日志内容通过消息队列或线程池异步写入数据库

### Requirement: 超时控制和降级机制
日志收集过程 SHALL 设置超时控制，失败时自动降级。

#### Scenario: 日志记录超时
- **WHEN** 日志记录超过设定时间（如 100ms）
- **THEN** 系统跳过日志记录，继续执行业务逻辑

#### Scenario: 日志记录失败
- **WHEN** 日志写入数据库失败
- **THEN** 系统记录降级日志（如写入本地文件），不抛出异常影响主业务

### Requirement: 日志查询接口
系统 SHALL 提供日志查询接口，支持多条件检索。

#### Scenario: 按条件查询日志
- **WHEN** 管理员调用查询接口并传入过滤条件
- **THEN** 返回符合条件的数据，支持分页

### Requirement: 日志内容脱敏
系统 SHALL 对敏感信息进行脱敏处理后再记录日志。

#### Scenario: 脱敏处理
- **WHEN** 日志内容包含敏感字段（如密码、token）
- **THEN** 系统自动将敏感信息替换为脱敏字符

## MODIFIED Requirements

### Requirement: 现有控制器
现有控制器方法 SHALL 能够通过添加 `@OperateLog` 注解来启用日志记录功能。

## REMOVED Requirements
无

## Technical Design

### 1. 注解定义
```typescript
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface OperateLog {
  String description() default "";
  String module() default "";
}
```

### 2. 切面拦截
- 拦截所有带有 `@OperateLog` 注解的方法
- 在方法执行前后进行日志记录
- 环绕通知处理异常情况

### 3. 日志实体
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Long | 主键 |
| userIp | String | 用户IP |
| interfacePath | String | 接口路径 |
| httpMethod | String | HTTP方法 |
| description | String | 操作描述 |
| module | String | 操作模块 |
| requestParams | String | 请求参数（JSON） |
| responseSummary | String | 返回结果摘要 |
| status | String | 状态（SUCCESS/FAIL） |
| errorMessage | String | 错误信息 |
| operateTime | Date | 操作时间 |
| duration | Long | 执行时长(ms) |

### 4. 异步处理
- 使用线程池或消息队列实现异步写入
- 配置核心线程数、最大线程数、队列容量
- 失败重试机制和降级策略
