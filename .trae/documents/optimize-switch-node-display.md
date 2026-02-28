# 开关节点显示优化计划

## 需求分析

根据条件判断节点的显示优化，将开关节点也修改为显示具体的条件表达式。

## 当前开关节点显示

只显示规则的标签名称：
```
[条件1] [条件2] [条件3]
默认
```

## 期望显示

显示具体的条件表达式：
```
节点.字段 == "值"
节点.count > 10
节点.status != "active"
默认
```

## 数据结构分析

开关节点支持两种规则类型：

### 1. SwitchRule（单条规则）
```typescript
interface SwitchRule {
  id: string
  label: string
  sourceNodeId?: string
  sourceFieldPath?: string
  operator: SwitchOperator  // '==', '!=', '>', '<', '>=', '<=', 'contains', 'not_contains', 'is_empty', 'is_not_empty', 'regex'
  targetType: 'node' | 'fixed'
  targetNodeId?: string
  targetFieldPath?: string
  fixedValue?: any
}
```

### 2. SwitchConditionGroup（条件组）
```typescript
interface SwitchConditionGroup {
  id: string
  label?: string
  logic: 'AND' | 'OR'
  rules: SwitchRule[]
}
```

## 实现步骤

### Step 1: 修改 SwitchLogicNodeView 类
在 `src/nodes/logic/views.ts` 中：

1. 复用 `ConditionLogicNodeView` 的辅助方法：
   - `getNodeName()` - 获取节点名称
   - `formatTargetValue()` - 格式化目标值

2. 新增方法：
   - `formatSwitchRule(rule: SwitchRule)` - 格式化单条开关规则
   - `formatSwitchRuleItem(item: SwitchRuleItem)` - 格式化规则项（支持单条规则和条件组）

3. 修改 `getContentHtml()` 方法：
   - 显示具体的条件表达式而非标签名称
   - 条件组显示为 `条件1 且 条件2` 格式
   - 最多显示3条规则
   - 保留"默认"标签显示

### Step 2: 验证修改
运行 lint 检查确保代码正确

## 预期效果

单条规则显示：
```
节点.status == "active"
节点.count > 10
默认
```

条件组显示：
```
节点.a > 1 且 节点.b < 10
节点.status == "done"
默认
```
