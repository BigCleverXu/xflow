# 后端优化实施规格文档

## Why

根据《项目全面优化分析报告》，后端存在多个性能和代码质量问题需要修复，以确保：
- 数据库查询效率提升，减少查询次数
- HTTP 客户端连接复用，提升性能
- 代码质量改善，减少重复代码
- 所有单元测试通过，不破坏现有功能

## What Changes

### P0 优化项（本次实施）

1. **数据库组合索引添加**
   - 为 `workflow_execution` 表添加 `(workflowId, status, startTime)` 组合索引
   - 为 `workflow_node_execution_log` 表添加 `(executionId, nodeId)` 组合索引
   - 位置: `backend/prisma/schema.prisma`

2. **HTTP 客户端单例模式优化**
   - 使用单例模式复用 HTTP 客户端实例
   - 添加默认 timeout 配置
   - 位置: `backend/src/common/http-client/http-client.factory.ts`

3. **execute/executeWithProgress 重构**
   - 提取 executeWorkflowCore 私有方法
   - 消除 execute 和 executeWithProgress 之间 >80% 的重复代码
   - 位置: `backend/src/modules/workflow/workflow.service.ts`

### 约束条件

- **不修改现有功能**: 所有更改仅限性能优化和代码重构
- **测试通过**: 修改后必须运行后端测试验证
- **Lint 通过**: 修改后必须运行 lint 检查
- **类型安全**: 所有更改必须通过 TypeScript 类型检查

## Impact

### 受影响的规格
- 无（纯优化任务，不涉及功能变更）

### 受影响的代码
- `backend/prisma/schema.prisma` - 数据库索引
- `backend/src/common/http-client/http-client.factory.ts` - HTTP 客户端
- `backend/src/modules/workflow/workflow.service.ts` - 服务重构

---

## ADDED Requirements

### Requirement: 数据库索引优化

系统 SHALL 提供优化的数据库索引配置：

#### Scenario: 执行记录查询优化
- **WHEN** 查询工作流执行记录（按 workflowId 和 status 过滤）
- **THEN** 使用组合索引加速查询

#### Scenario: 节点执行日志查询优化
- **WHEN** 查询指定执行的节点日志
- **THEN** 使用 (executionId, nodeId) 组合索引加速查询

---

## MODIFIED Requirements

### Requirement: HTTP 客户端单例模式

HTTP 客户端 SHALL 使用单例模式复用实例：

#### Scenario: HTTP 客户端实例复用
- **WHEN** 多个请求需要使用 HTTP 客户端
- **THEN** 复用同一实例，避免重复创建连接

#### Scenario: 默认超时配置
- **WHEN** 创建 HTTP 请求时未指定超时
- **THEN** 使用默认 30000ms 超时

### Requirement: execute 方法重构

workflow.service SHALL 提取公共执行逻辑：

#### Scenario: 代码重复消除
- **WHEN** execute 和 executeWithProgress 执行工作流
- **THEN** 共用 executeWorkflowCore 方法，消除重复代码

---

## 技术实现细节

### 1. 数据库索引

```prisma
// workflow_execution 添加组合索引
@@index([workflowId, status, startTime])

// workflow_node_execution_log 添加组合索引
@@index([executionId, nodeId])
```

### 2. HTTP 客户端单例

```typescript
// 使用 Map 存储实例
private static instanceCache = new Map<string, AxiosInstance>()

static getInstance(config: HttpClientConfig): AxiosInstance {
  const key = this.generateCacheKey(config)
  if (!this.instanceCache.has(key)) {
    const instance = this.create(config)
    this.instanceCache.set(key, instance)
  }
  return this.instanceCache.get(key)!
}
```

### 3. execute 重构

```typescript
// 提取 executeWorkflowCore 私有方法
private async executeWorkflowCore(
  workflow: Workflow,
  publishedVersion: WorkflowVersion,
  snapshot: WorkflowSnapshot,
  inputVariables: InputVariable[],
  // ... 公共参数
): Promise<ExecutionContext> {
  // 公共逻辑：定义解析、节点映射构建、输入验证、缓存初始化
}

// execute 和 executeWithProgress 调用 executeWorkflowCore
```
