# 后端代码问题优化规范

## Why
根据 `backend-code-analysis-report.md` 分析报告，后端项目存在 14 个问题需要优化，其中 4 个中优先级问题和 10 个低优先级问题。

## What Changes

### 中优先级优化
1. **PrismaService 动态方法调用优化** - 使用类型安全的方法替代字符串参数调用
2. **CORS 配置优化** - 生产环境限制具体域名

### 低优先级优化
3. WorkflowService 拆分 - 拆分为更小的模块
4. N+1 查询优化 - 使用 include 预加载
5. http-node.executor.ts 拆分
6. Redis 缓存（可选）
7. 健康检查端点
8. Logger 统一
9. 魔法字符串替换为枚举
10. 结构化日志
11. Rate Limit 响应头
12. 移除冗余依赖
13. 数据库迁移记录
14. JSDoc 注释补充

## Impact
- Affected specs: 无
- Affected code:
  - `src/prisma/prisma.service.ts`
  - `src/main.ts`
  - `src/modules/workflow/workflow.service.ts`
  - `src/modules/workflow/executors/nodes/http-node.executor.ts`
  - `package.json`

## ADDED Requirements

### Requirement: CORS 配置优化
系统应在生产环境使用环境变量限制具体的允许域名。

#### Scenario: 开发环境
- **WHEN** NODE_ENV 不是 production
- **THEN** CORS 允许所有域名

#### Scenario: 生产环境
- **WHEN** NODE_ENV 是 production 且 CORS_ORIGIN 已配置
- **THEN** CORS 只允许配置的域名

### Requirement: 日志输出统一
系统应统一使用 NestJS Logger 替代 console 输出。

#### Scenario: 日志记录
- **WHEN** 需要记录日志时
- **THEN** 使用 `this.logger.log()` 或 `this.logger.error()`

### Requirement: 魔法字符串替换
系统应使用枚举或常量替代硬编码的魔法字符串。

#### Scenario: 状态值使用
- **WHEN** 需要使用工作流状态时
- **THEN** 使用 `WorkflowStatus.DRAFT` 而非 `'draft'`

## MODIFIED Requirements

### Requirement: PrismaService 类型安全
**Original**: 使用字符串参数调用模型方法
**Modified**: 使用泛型方法，提供编译期类型检查

## REMOVED Requirements
无

## 技术约束
1. 保持向后兼容，不破坏现有 API
2. 确保所有测试通过
3. 遵循 NestJS 最佳实践
