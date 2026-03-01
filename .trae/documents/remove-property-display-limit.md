# 移除属性显示数量限制计划

## 问题分析

当前多个节点视图中存在属性显示数量限制，只显示前3个，超出部分用 "+N" 省略：

| 文件 | 节点类型 | 限制代码 | 受影响属性 |
|------|----------|----------|------------|
| `BaseNodeViews.ts` | StartNodeView | `slice(0, 3)` | 输入变量 |
| `BaseNodeViews.ts` | EndNodeView | `slice(0, 3)` | 输出变量 |
| `logic/views.ts` | ConditionLogicNodeView | `slice(0, 3)` | 条件规则 |
| `logic/views.ts` | SwitchLogicNodeView | `slice(0, 3)` | 分支规则 |
| `output/views.ts` | HttpRequestNodeView | `slice(0, 3)` | 输出属性 |

## 解决方案

由于已经实现了节点高度动态适配，可以移除这些限制，让所有属性全部显示，节点高度会自动调整。

## 修改文件

1. `src/nodes/base/BaseNodeViews.ts`
2. `src/nodes/logic/views.ts`
3. `src/nodes/output/views.ts`

## 具体修改

### 1. BaseNodeViews.ts - StartNodeView

**修改前：**
```typescript
const varList = inputVariables
  .slice(0, 3)
  .map(...)
  .join('')
const more = inputVariables.length > 3 ? `<span style="color: #8c8c8c;">+${inputVariables.length - 3}</span>` : ''
return `<div style="display: flex; flex-wrap: wrap; gap: 2px;">${varList}${more}</div>`
```

**修改后：**
```typescript
const varList = inputVariables
  .map(...)
  .join('')
return `<div style="display: flex; flex-wrap: wrap; gap: 2px;">${varList}</div>`
```

### 2. BaseNodeViews.ts - EndNodeView

同上，移除 `slice(0, 3)` 和 `more` 逻辑。

### 3. logic/views.ts - ConditionLogicNodeView

移除 `slice(0, 3)` 和 `moreHtml` 逻辑，显示所有条件规则。

### 4. logic/views.ts - SwitchLogicNodeView

移除 `slice(0, 3)` 和 `moreHtml` 逻辑，显示所有分支规则。

### 5. output/views.ts - HttpRequestNodeView

移除 `slice(0, 3)` 限制，显示所有输出属性。

## 验证步骤

1. 运行 lint 检查
2. 运行测试确保功能正常
