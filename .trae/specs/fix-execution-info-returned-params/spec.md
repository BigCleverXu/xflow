# 修复 execution-info 接口返回错误参数问题

## Why

当前 `/api/workflow/instance/{id}/execution-info` 接口存在功能异常：接口未按预期返回工作流实例**发布时**的入参和出参数据，而是错误地返回了**最新的**参数数据。这导致用户无法查看工作流历史发布版本的参数信息。

## What Changes

### 问题分析

接口当前实现逻辑：
1. 查询工作流 `workflow`
2. 查询 `currentVersion`（最新版本号）
3. 根据 `currentVersion` 查询版本和快照
4. 从快照的 `definition.nodes` 中提取 start-node 和 end-node 的 inputVariables/outputVariables

**问题根源**：使用的是 `currentVersion`（最新版本号），而非 `latestPublishedVersion`（最新已发布版本号）

### 修复方案

修改 `getExecutionInfo` 方法，将查询条件从 `currentVersion` 改为 `latestPublishedVersion`：

```typescript
// 当前错误代码
const currentVersion = await this.prisma.workflowVersion.findFirst({
  where: {
    workflowId: id,
    versionNumber: workflow.currentVersion,  // 使用的是最新版本
  },
});

// 修复后
const publishedVersion = await this.prisma.workflowVersion.findFirst({
  where: {
    workflowId: id,
    versionNumber: workflow.latestPublishedVersion,  // 使用最新已发布版本
  },
});
```

### 代码位置
- `backend/src/modules/workflow/workflow.service.ts` - `getExecutionInfo` 方法

## Impact

### 受影响的规格
- 工作流实例执行信息查询

### 受影响的代码
- `backend/src/modules/workflow/workflow.service.ts` - `getExecutionInfo` 方法

---

## ADDED Requirements

### Requirement: 返回正确版本的参数

系统 SHALL 返回工作流实例**发布时**的入参和出参信息：

#### Scenario: 查询已发布工作流的执行信息
- **WHEN** 用户调用 `/api/workflow/instance/{id}/execution-info`
- **THEN** 返回 `latestPublishedVersion` 版本的 inputVariables 和 outputVariables
- **AND** 不返回 `currentVersion`（未发布的草稿版本）的参数

#### Scenario: 工作流从未发布
- **WHEN** 工作流存在但从未发布（latestPublishedVersion 为 null）
- **THEN** 返回适当的错误或空数据

---

## 技术实现细节

### 修复步骤

1. 读取 `workflow.service.ts` 中的 `getExecutionInfo` 方法
2. 将 `workflow.currentVersion` 改为 `workflow.latestPublishedVersion`
3. 添加空值检查（当 `latestPublishedVersion` 为 null 时）
4. 运行测试验证修复

### 单元测试要求

需要编写或更新单元测试覆盖以下场景：
1. 工作流已发布，验证返回的是发布版本参数
2. 工作流从未发布，验证返回适当错误
3. 工作流多次发布，验证返回最新发布版本参数