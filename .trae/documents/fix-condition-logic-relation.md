# 条件判断节点逻辑关系显示修复计划

## 问题分析

**当前显示：**
```
开始.a == "1" 且 开始.a > "2" 或 开始.a == "3"
```

**期望显示：**
```
开始.a == "1" 或 开始.a > "2" 或 开始.a == "3"
```

**问题原因：**
当前代码在第50-51行使用 `conditionRules[index].logicRelation`：
```typescript
const logicLabel = index < displayRules.length - 1
  ? `${this.getLogicRelationLabel(conditionRules[index].logicRelation)}`
  : ''
```

`logicRelation` 字段表示当前规则与前一条规则之间的逻辑关系：
- 第1条规则的 `logicRelation` 是默认值 'AND'（因为没有前一条规则）
- 第2条规则的 `logicRelation` 是 'OR'（用户设置的）
- 第3条规则的 `logicRelation` 是 'OR'（用户设置的）

**正确逻辑：**
逻辑关系应该显示在规则之间，使用**下一条规则**的 `logicRelation`：
- 第1条规则后显示第2条的 logicRelation（OR）
- 第2条规则后显示第3条的 logicRelation（OR）
- 最后一条规则后不显示

## 实现步骤

### Step 1: 修复逻辑关系显示
修改 `src/nodes/logic/views.ts` 中的 `getContentHtml` 方法：
- 将 `conditionRules[index].logicRelation` 改为 `conditionRules[index + 1].logicRelation`
- 这样第1条规则后显示第2条规则的关系，第2条规则后显示第3条规则的关系

### Step 2: 验证修改
运行 lint 检查确保代码正确
