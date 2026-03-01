# 节点执行器模块化重构 Spec

## Why
当前 `src/nodes/executors/index.ts` 文件包含了所有节点类型的执行逻辑（约1300行代码），存在以下问题：
- 单文件过大，难以维护
- 新增节点类型需要修改现有文件
- 逻辑耦合度高，违反单一职责原则
- 没有清晰的接口规范和注册机制

## What Changes
- 将节点执行器拆分为独立模块，每个节点类型对应一个文件
- 建立统一的节点执行器接口规范
- 实现自动注册机制，新增节点只需创建文件即可集成
- 提取公共工具函数到独立模块
- 类型定义写入 `/Users/jackxu/Desktop/code/vue/workflow/src/types` 目录

### 目录结构设计
```
src/nodes/executors/
├── index.ts              # 主入口，导出注册机和公共类型
├── registry.ts           # 节点注册机
├── types.ts              # 执行器相关类型
├── utils/
│   ├── index.ts          # 导出所有工具函数
│   ├── comparison.ts     # 值比较函数
│   ├── evaluation.ts     # 条件评估函数
│   └── helpers.ts        # 辅助函数
├── nodes/
│   ├── index.ts          # 导出所有节点执行器
│   ├── startNode.ts      # 开始节点
│   ├── endNode.ts        # 结束节点
│   ├── httpRequestNode.ts # HTTP请求节点
│   ├── conditionNode.ts  # 条件判断节点
│   ├── switchNode.ts     # 开关节点
│   └── delayNode.ts      # 延迟节点
```

### 接口规范设计
```typescript
// 节点执行器接口
interface NodeExecutor {
  (context: NodeExecutionContext): Promise<NodeExecutionResult>
}

// 节点注册项
interface NodeRegistryItem {
  type: string              // 节点类型标识
  executor: NodeExecutor     // 执行函数
  description?: string      // 节点描述
}

// 注册机接口
interface NodeRegistry {
  register(item: NodeRegistryItem): void
  getExecutor(type: string): NodeExecutor | undefined
  getAllTypes(): string[]
}
```

### 新增节点开发指南
1. 在 `nodes/` 目录创建 `xxxNode.ts` 文件
2. 实现 `NodeExecutor` 接口
3. 在 `registry.ts` 中注册（或使用自动注册）

## Impact
- **影响文件**:
  - `src/nodes/executors/index.ts` - 拆分为多个模块
  - `src/nodes/executors/ruleFormatters.ts` - 保持不变，供新模块引用
  - `src/types/` - 新增执行器相关类型定义

- **受影响功能**:
  - 节点执行流程（start, end, http-request, condition-logic, switch-logic, delay-logic）
  - 现有功能需保持完全兼容

## ADDED Requirements

### Requirement: 节点执行器模块化架构
系统 SHALL 提供模块化的节点执行器架构，实现以下能力：

#### Scenario: 节点执行器独立模块
- **WHEN** 开发者创建新的节点类型执行器
- **THEN** 只需在 `nodes/` 目录创建对应的执行器文件并实现 `NodeExecutor` 接口
- **AND** 无需修改其他文件，执行器自动被注册机识别

#### Scenario: 节点注册机工作流程
- **WHEN** 应用启动或执行器模块加载时
- **THEN** 所有节点执行器自动注册到注册机
- **AND** 可以通过 `getExecutor(type)` 获取对应执行器

### Requirement: 统一类型定义
系统 SHALL 在 `/Users/jackxu/Desktop/code/vue/workflow/src/types` 目录提供完整的执行器类型定义：

#### Scenario: 类型导出
- **WHEN** 其他模块需要使用执行器相关类型
- **THEN** 可以从类型定义文件导入所需类型

## MODIFIED Requirements

### Requirement: 现有节点执行器重构
现有6种节点类型的执行逻辑 SHALL 按照单一职责原则拆分到独立模块：
- `executeStartNode` -> `nodes/startNode.ts`
- `executeEndNode` -> `nodes/endNode.ts`
- `executeHttpRequestNode` -> `nodes/httpRequestNode.ts`
- `executeConditionNode` -> `nodes/conditionNode.ts`
- `executeSwitchNode` -> `nodes/switchNode.ts`
- `executeDelayNode` -> `nodes/delayNode.ts`

## REMOVED Requirements

### Requirement: 单文件执行器
**Reason**: 代码组织混乱，难以维护和扩展
**Migration**: 使用新的模块化架构替代

## 验收标准

1. 拆分后的代码功能与原代码完全一致
2. 新增节点类型时只需创建对应文件即可使用
3. 所有单元测试通过
4. 类型定义完整且可导出使用
