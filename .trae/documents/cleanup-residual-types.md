# 清理残留类型引用计划

## 问题分析

在代码库中发现以下残留的类型引用：

### 1. `src/nodes/base/BaseNodeModel.ts`
- `NodeStyleCategory` 类型包含已删除的类别：`'input' | 'process' | 'storage'`
- `NodeStyleConfig` 对象包含这些类别的样式配置

### 2. `src/utils/nodeUtils.ts`
- `getNodeColorByType` 函数包含对 `'process'` 的判断

## 修改计划

### Task 1: 修改 `src/nodes/base/BaseNodeModel.ts`
- 将 `NodeStyleCategory` 类型修改为：`'output' | 'logic' | 'custom'`
- 删除 `NodeStyleConfig` 中的 `input`、`process`、`storage` 配置项

### Task 2: 修改 `src/utils/nodeUtils.ts`
- 删除 `getNodeColorByType` 函数中对 `'process'` 的判断

### Task 3: 验证
- 运行类型检查 `pnpm lint`
- 运行测试 `pnpm test`

## 修改后的类型

```typescript
// BaseNodeModel.ts
export type NodeStyleCategory = 'output' | 'logic' | 'custom'

export const NodeStyleConfig: Record<NodeStyleCategory, NodeStyleConfigItem> = {
  output: {
    fill: '#f9f0ff',
    stroke: '#722ed1'
  },
  logic: {
    fill: '#fff7e6',
    stroke: '#fa8c16'
  },
  custom: {
    fill: '#fafafa',
    stroke: '#8c8c8c'
  }
}
```

```typescript
// nodeUtils.ts
export function getNodeColorByType(nodeType: string): string {
  if (nodeType.includes('logic')) return '#fa8c16'
  if (nodeType.includes('output')) return '#722ed1'
  return '#8c8c8c'
}
```
