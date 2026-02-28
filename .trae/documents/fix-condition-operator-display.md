# 开始节点和开关节点条件显示问题修复计划

## 问题描述
当条件选择为"空"或"不为空"时，节点没有显示中文条件，而是显示 `is_empty` 和 `is_not_empty`，没有直接显示为"为空"和"不为空"。

## 问题分析

### 根本原因
在 `src/nodes/logic/views.ts` 文件中：

1. **`formatSwitchRule` 函数**（第23-34行）：已经正确处理了 `is_empty` 和 `is_not_empty`，显示为"为空"和"不为空"。

2. **`formatConditionRule` 方法**（第57-64行）：没有对 `is_empty` 和 `is_not_empty` 操作符进行特殊处理，直接拼接显示，导致显示原始值 `is_empty` 而不是中文"为空"。

### 相关代码位置

**问题代码** - `src/nodes/logic/views.ts` 第57-64行：
```typescript
private formatConditionRule(rule: ConditionRule): string {
  const sourceNodeName = this.getNodeName(rule.sourceNodeId)
  const sourceField = rule.sourceFieldPath || ''
  const source = sourceField ? `${sourceNodeName}.${sourceField}` : sourceNodeName
  const operator = rule.operator
  const target = this.formatTargetValue(rule)
  return `${source} ${operator} ${target}`  // 问题：直接显示 operator 原始值
}
```

**正确示例** - `formatSwitchRule` 函数（第23-34行）：
```typescript
function formatSwitchRule(rule: SwitchRule, graphModel: any): string {
  // ...
  if (operator === 'is_empty') return `${source} 为空`
  if (operator === 'is_not_empty') return `${source} 不为空`
  return `${source} ${operator} ${target}`
}
```

## 修复方案

### 步骤1：修改 `formatConditionRule` 方法
在 `src/nodes/logic/views.ts` 文件中，修改 `ConditionLogicNodeView` 类的 `formatConditionRule` 方法，添加对 `is_empty` 和 `is_not_empty` 操作符的特殊处理。

**修改后的代码**：
```typescript
private formatConditionRule(rule: ConditionRule): string {
  const sourceNodeName = this.getNodeName(rule.sourceNodeId)
  const sourceField = rule.sourceFieldPath || ''
  const source = sourceField ? `${sourceNodeName}.${sourceField}` : sourceNodeName
  const operator = rule.operator

  if (operator === 'is_empty') return `${source} 为空`
  if (operator === 'is_not_empty') return `${source} 不为空`

  const target = this.formatTargetValue(rule)
  return `${source} ${operator} ${target}`
}
```

### 步骤2：更新测试用例
更新 `src/nodes/test/SwitchNode.test.ts` 中相关的测试用例，确保测试覆盖中文显示的正确性。

## 影响范围
- 条件节点（ConditionLogicNode）的显示
- 不影响开关节点（SwitchLogicNode），因为 `formatSwitchRule` 已经正确处理

## 验证方法
1. 创建一个条件节点，选择"为空"或"不为空"操作符
2. 确认节点上显示的是中文"为空"/"不为空"而不是 `is_empty`/`is_not_empty`
3. 运行测试确保功能正常
