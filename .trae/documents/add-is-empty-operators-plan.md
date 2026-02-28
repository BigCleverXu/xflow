# 为条件节点添加"为空"和"不为空"运算符计划

## 背景
当前条件节点（ConditionOperator）的运算符数量少于开关节点（SwitchOperator），缺少 `IS_EMPTY`（为空）和 `IS_NOT_EMPTY`（不为空）两个运算符。

## 当前状态对比

| 运算符 | 条件节点 | 开关节点 |
|--------|----------|----------|
| 等于 (==) | ✅ | ✅ |
| 不等于 (!=) | ✅ | ✅ |
| 大于 (>) | ✅ | ✅ |
| 小于 (<) | ✅ | ✅ |
| 大于等于 (>=) | ✅ | ✅ |
| 小于等于 (<=) | ✅ | ✅ |
| 包含 | ✅ | ✅ |
| 不包含 | ✅ | ✅ |
| 为空 | ✅ 已完成 | ✅ |
| 不为空 | ✅ 已完成 | ✅ |

## 实现步骤

### 步骤 1: 添加类型定义 ✅
**文件**: `src/types/model/node.ts`

在 `ConditionOperator` 枚举中添加：
```typescript
IS_EMPTY = 'is_empty',
IS_NOT_EMPTY = 'is_not_empty'
```

### 步骤 2: 添加执行器比较逻辑 ✅
**文件**: `src/nodes/executors/index.ts`

在 `compareValues` 函数中添加 `IS_EMPTY` 和 `IS_NOT_EMPTY` 的 case 分支：
- `IS_EMPTY`: 判断值是否为空（null、undefined、空字符串、空数组）
- `IS_NOT_EMPTY`: 判断值是否不为空

### 步骤 3: 添加UI组件选项 ✅
**文件**: `src/components/ConditionRuleEditor.vue`

在 `operatorOptions` 数组中添加：
```typescript
{ value: ConditionOperator.IS_EMPTY, label: '为空' },
{ value: ConditionOperator.IS_NOT_EMPTY, label: '不为空' }
```

添加 `isNoTargetOperator` 函数处理这两个运算符不需要目标值的特殊情况。

### 步骤 4: 添加测试用例 ✅
**文件**: `src/nodes/test/ConditionExecutor.test.ts`

添加了17个新测试用例覆盖：
- `IS_EMPTY` 运算符测试（null、undefined、空字符串、空数组、非空值）
- `IS_NOT_EMPTY` 运算符测试（非空字符串、非空数组、数字、对象、空值）
- 与 AND/OR 逻辑组合测试

### 步骤 5: 运行测试验证 ✅
所有 342 个测试用例全部通过。

## 文件修改清单
1. `src/types/model/node.ts` - 添加枚举值 ✅
2. `src/nodes/executors/index.ts` - 添加比较逻辑 ✅
3. `src/components/ConditionRuleEditor.vue` - 添加UI选项和处理逻辑 ✅
4. `src/nodes/test/ConditionExecutor.test.ts` - 添加测试用例 ✅
