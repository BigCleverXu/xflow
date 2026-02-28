# 条件规则中文日志显示修复计划

## 问题分析

当前存在三个问题：

1. **message 属性中不应显示规则** - 规则描述应该只在 `conditionRuleDescriptions` 属性中显示，不应在日志 message 中显示

2. **节点标签格式问题** - 当前显示 `开始 等于 112`，应显示为 `开始.v 包含 112`（节点标签不应包含 nodeId）

3. **第一条规则不应显示逻辑关系** - 当前显示 `且 开始.v 包含 112`，第一条规则应显示为 `开始.v 包含 112`（不显示"且"）

## 修复步骤

### Step 1: 修改 `getNodeLabel` 函数
**文件**: `src/nodes/executors/index.ts`

修改 `getNodeLabel` 函数，不再在节点标签中包含 nodeId：
```typescript
// 修改前
return text ? `${text}(${nodeId})` : nodeId

// 修改后
return text || nodeId
```

### Step 2: 移除 message 中的规则摘要
**文件**: `src/nodes/executors/index.ts`

移除条件判断节点和开关节点 message 中的 `ruleSummary` 部分：
```typescript
// 修改前
const message = `条件判断节点 ${nodeText}: 执行成功 (${duration}ms)${ruleSummary} | ${portMessage}`

// 修改后
const message = `条件判断节点 ${nodeText}: 执行成功 (${duration}ms) | ${portMessage}`
```

### Step 3: 修复第一条规则的逻辑关系显示
**文件**: `src/nodes/executors/ruleFormatters.ts`

修改 `formatConditionRuleToChinese` 函数，第一条规则不显示逻辑关系前缀。需要修改函数签名，添加规则索引参数：
```typescript
export function formatConditionRuleToChinese(
  rule: ConditionRule,
  getNodeLabel: (nodeId: string) => string,
  index: number = 0
): string {
  const parts: string[] = []

  // 只有非第一条规则才显示逻辑关系
  if (index > 0 && rule.logicRelation) {
    parts.push(rule.logicRelation === 'AND' ? '且' : '或')
  }
  // ... 其余代码不变
}

export function formatConditionRulesToChinese(
  rules: ConditionRule[],
  getNodeLabel: (nodeId: string) => string
): string[] {
  return rules.map((rule, index) => formatConditionRuleToChinese(rule, getNodeLabel, index))
}
```

## 预期结果

修复后 `conditionRuleDescriptions` 显示：
```json
[
  "开始.v 包含 112",
  "或 开始.a 等于 1"
]
```

日志 message 显示：
```
条件判断节点 节点名称: 执行成功 (10ms) | 输出到 true 端口
```
