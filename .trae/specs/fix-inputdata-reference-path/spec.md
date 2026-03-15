# 修复节点执行日志 inputData 引用路径记录问题

## Why

当前节点执行日志的 `inputData` 属性没有正确记录引用属性的来源节点路径。例如：HTTP请求节点引用了开始节点的 `a` 属性，`inputData` 应该记录 `"开始.a": value`，但实际上记录的是 `"HTTP请求节点.a": value`。这导致用户无法在执行日志中正确追溯数据的来源。

## What Changes

- 修复 `http-node.executor.ts` - 正确构建包含引用路径的 `inputData`
- 修复 `serialize-node.executor.ts` - 正确构建包含引用路径的 `inputData`
- 修复 `deserialize-node.executor.ts` - 正确构建包含引用路径的 `inputData`
- 修复 `condition-node.executor.ts` - 正确构建包含引用路径的 `inputData`
- 修复 `switch-node.executor.ts` - 正确构建包含引用路径的 `inputData`
- 修复 `delay-node.executor.ts` - 正确构建包含引用路径的 `inputData`（如有引用）
- 更新相关单元测试以验证修复

## Impact

- Affected specs: 节点执行日志的数据来源追溯能力
- Affected code:
  - `backend/src/modules/workflow/executors/nodes/http-node.executor.ts`
  - `backend/src/modules/workflow/executors/nodes/serialize-node.executor.ts`
  - `backend/src/modules/workflow/executors/nodes/deserialize-node.executor.ts`
  - `backend/src/modules/workflow/executors/nodes/condition-node.executor.ts`
  - `backend/src/modules/workflow/executors/nodes/switch-node.executor.ts`
  - `backend/src/modules/workflow/executors/nodes/delay-node.executor.ts`
  - 相关测试文件

## ADDED Requirements

### Requirement: inputData 引用路径记录

节点执行日志的 `inputData` 属性应正确记录引用属性的来源节点路径。

#### Scenario: HTTP请求节点引用开始节点属性
- **WHEN** HTTP请求节点的参数引用了开始节点的 `a` 属性
- **THEN** `inputData` 应记录 `"开始.a": value` 而非 `"HTTP请求节点.a": value`

#### Scenario: 序列化节点引用上游节点属性
- **WHEN** 序列化节点引用了上游节点的特定属性路径
- **THEN** `inputData` 应记录 `"上游节点名称.属性路径": value`

#### Scenario: 反序列化节点引用上游节点属性
- **WHEN** 反序列化节点引用了上游节点的特定属性路径
- **THEN** `inputData` 应记录 `"上游节点名称.属性路径": value`

#### Scenario: 条件判断节点引用多个上游节点
- **WHEN** 条件判断节点的规则引用了多个上游节点的属性
- **THEN** `inputData` 应记录所有引用的来源节点路径

#### Scenario: 开关节点引用上游节点属性
- **WHEN** 开关节点的规则引用了上游节点的属性
- **THEN** `inputData` 应记录所有引用的来源节点路径

## MODIFIED Requirements

### Requirement: NodeExecutionResult.inputData 格式

节点执行结果返回的 `inputData` 应使用来源节点名称作为键前缀，而非当前节点名称。

**修改前：**
```typescript
inputData: { "当前节点.属性": value }
```

**修改后：**
```typescript
inputData: { "来源节点.属性": value }
```

## REMOVED Requirements

无移除的需求。
