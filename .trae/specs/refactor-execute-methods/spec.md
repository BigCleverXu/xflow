# Backend execute/executeWithProgress 重构规格文档

## Why

根据《项目全面优化分析报告》2.2 节，workflow.service.ts 中存在严重的代码重复问题：
- execute 方法 (624-822行) 和 executeWithProgress 方法 (824-1035行) 重复率 >80%
- 公共逻辑包括：定义解析、节点映射构建、输入验证、缓存初始化
- 重复代码超过 200 行，严重影响可维护性

## What Changes

### 核心重构

1. **提取 executeWorkflowCore 私有方法**
   - 将 execute 和 executeWithProgress 的公共逻辑提取到独立方法
   - 公共逻辑：定义解析、节点映射构建、输入验证、缓存初始化
   - 差异化逻辑通过参数和回调函数区分

2. **重构 execute 方法**
   - 使用提取后的 executeWorkflowCore
   - 保留取消检查逻辑（通过 cancelledFlag）

3. **重构 executeWithProgress 方法**
   - 使用提取后的 executeWorkflowCore
   - 通过 progressCallback 参数传递进度回调

### 代码位置
- `backend/src/modules/workflow/workflow.service.ts`

## Impact

### 受影响的规格
- 工作流执行功能 (execute, executeWithProgress)

### 受影响的代码
- `backend/src/modules/workflow/workflow.service.ts`
- 相关测试文件可能需要调整

---

## ADDED Requirements

### Requirement: executeWorkflowCore 私有方法提取

系统 SHALL 提供 executeWorkflowCore 私有方法以消除代码重复：

#### Scenario: 公共逻辑提取
- **WHEN** execute 或 executeWithProgress 执行工作流
- **THEN** 共用定义解析、节点映射构建、输入验证、缓存初始化逻辑

#### Scenario: 差异化逻辑保留
- **WHEN** execute 执行时
- **THEN** 使用 cancelledFlag 检查取消状态
- **WHEN** executeWithProgress 执行时
- **THEN** 通过 progressCallback 报告执行进度

---

## 技术实现细节

### 重构策略

```typescript
// 提取公共方法
private async executeWorkflowCore(
  workflow: Workflow,
  publishedVersion: WorkflowVersion,
  snapshot: WorkflowSnapshot,
  inputVariables: InputVariable[],
  executionId: string,
  cancelledFlag: { value: boolean },
  progressCallback?: (progress: number, nodeId?: string) => void,
): Promise<ExecutionContext> {
  // 1. 定义解析 (公共)
  // 2. 节点映射构建 (公共)
  // 3. 输入验证 (公共)
  // 4. 缓存初始化 (公共)
  // 5. 差异化逻辑通过回调处理
}

// execute 使用 cancelledFlag
async execute(id: string, inputVariables: InputVariable[]): Promise<ExecuteWorkflowDto> {
  const cancelledFlag = { value: false };
  return this.executeWorkflowCore(
    workflow, version, snapshot, inputVariables,
    executionId, cancelledFlag
  );
}

// executeWithProgress 使用 progressCallback
async executeWithProgress(
  id: string,
  inputVariables: InputVariable[],
  progressCallback: (progress: number, nodeId?: string) => void
): Promise<ExecuteWorkflowDto> {
  const cancelledFlag = { value: false };
  return this.executeWorkflowCore(
    workflow, version, snapshot, inputVariables,
    executionId, cancelledFlag, progressCallback
  );
}
```

### 关键注意事项

1. **保持功能等价性**: 重构后必须产生相同执行结果
2. **保留错误处理**: 原有错误处理逻辑必须完整保留
3. **保留状态管理**: 执行状态更新逻辑不变
4. **测试覆盖**: 重构后必须通过所有现有测试

---

## 风险评估

| 风险类型 | 等级 | 缓解策略 |
|----------|------|----------|
| 破坏现有功能 | 中 | 提取方法而非修改逻辑 |
| 状态管理错误 | 中 | 保持原有状态更新顺序 |
| 进度回调丢失 | 中 | 通过参数传递而非复制代码 |

---

## 验证标准

1. **代码重复率**: 从 >80% 降低到 <20%
2. **功能等价性**: 所有现有测试通过
3. **代码行数**: execute + executeWithProgress 总行数减少 >40%
4. **Lint 通过**: 无代码规范问题
5. **类型安全**: TypeScript 编译无错误