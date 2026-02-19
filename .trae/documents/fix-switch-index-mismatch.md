# 修复开关节点条件匹配索引问题

## 问题分析

**根本原因**：节点模型和执行器使用了不同的索引计算方式。

### 节点模型 (`SwitchLogicNodeModel.getDefaultAnchor`)
- 使用 `getEnabledRules()` 过滤出启用的规则
- 为每个启用的规则生成连接点，索引从 0 开始：`_output_0`, `_output_1`, ...
- **连接点索引是启用规则列表中的索引**

### 执行器 (`executeSwitchNode`)
- 遍历 `switchRules` 数组，使用数组索引 `i` 作为 `matchedIndex`
- 跳过禁用的规则（`continue`），但索引 `i` 仍然是原始数组索引
- **返回的 matchedIndex 是原始数组中的索引**

### 示例
假设有 3 条规则：
- 规则 0：禁用
- 规则 1：启用
- 规则 2：启用

**节点模型生成的连接点**：
- `_output_0` -> 对应规则 1（第一个启用的规则）
- `_output_1` -> 对应规则 2（第二个启用的规则）
- `_output_default`

**执行器返回**：
- 如果规则 1 匹配，`matchedIndex = 1`
- 流程执行器查找 `_output_1`，但实际应该查找 `_output_0`

这就是为什么条件总是走默认连接点的原因！

## 修复方案

修改执行器 `executeSwitchNode`，返回**启用规则列表中的索引**而不是原始数组索引。

### 修改文件
- `src/nodes/executors/index.ts`

### 修改内容
```typescript
let enabledIndex = 0  // 新增：启用规则的索引

for (let i = 0; i < switchRules.length; i++) {
  const ruleItem = switchRules[i] as SwitchRuleItem
  
  if (isSwitchRule(ruleItem)) {
    if (!ruleItem.enabled) {
      continue  // 跳过禁用规则，但不增加 enabledIndex
    }
    const evalResult = evaluateSwitchRule(ruleItem, executionStore, context.inputData)
    if (evalResult.result) {
      matchedIndex = enabledIndex  // 使用启用规则的索引
      matchedLabel = ruleItem.label
      break
    }
    enabledIndex++  // 处理完一个启用规则后增加索引
  } else if (isSwitchConditionGroup(ruleItem)) {
    if (!ruleItem.enabled) {
      continue
    }
    const groupResult = evaluateConditionGroup(ruleItem, executionStore, context.inputData)
    if (groupResult.result) {
      matchedIndex = enabledIndex  // 使用启用规则的索引
      matchedLabel = `条件组 ${i + 1}`
      break
    }
    enabledIndex++
  }
}
```

## 验证
- 添加测试用例验证禁用规则不影响索引计算
- 运行所有单元测试确保通过
