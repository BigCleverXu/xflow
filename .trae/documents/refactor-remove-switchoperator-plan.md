# 重构计划：移除 SwitchOperator，统一使用 ConditionOperator

## 背景
当前代码库中存在两个功能完全相同的运算符枚举：`SwitchOperator` 和 `ConditionOperator`。两者现在具有完全相同的运算符集合，这造成了代码冗余。本计划旨在移除 `SwitchOperator`，统一使用 `ConditionOperator`。

## 当前状态

### ConditionOperator (保留)
```typescript
export enum ConditionOperator {
  GT = '>',
  LT = '<',
  EQ = '==',
  NE = '!=',
  GTE = '>=',
  LTE = '<=',
  CONTAINS = '包含',
  NOT_CONTAINS = '不包含',
  IS_EMPTY = 'is_empty',
  IS_NOT_EMPTY = 'is_not_empty'
}
```

### SwitchOperator (已移除) ✅

## 受影响的文件

| 文件 | 修改内容 | 状态 |
|------|----------|------|
| `src/types/model/node.ts` | 删除 `SwitchOperator` 枚举，更新类型引用 | ✅ |
| `src/nodes/executors/index.ts` | 替换 `SwitchOperator` 为 `ConditionOperator` | ✅ |
| `src/components/SwitchRuleEditor.vue` | 替换 `SwitchOperator` 为 `ConditionOperator` | ✅ |
| `src/nodes/test/SwitchNode.test.ts` | 更新测试用例中的枚举引用 | ✅ |

## 实现步骤

### 步骤 1: 更新类型定义 ✅
**文件**: `src/types/model/node.ts`

1. 删除 `SwitchOperator` 枚举定义
2. 更新 `SwitchRule` 接口，将 `operator: SwitchOperator` 改为 `operator: ConditionOperator`

### 步骤 2: 更新执行器 ✅
**文件**: `src/nodes/executors/index.ts`

1. 从导入中移除 `SwitchOperator`
2. 将 `compareWithOperator` 函数的参数类型从 `SwitchOperator` 改为 `ConditionOperator`
3. 更新函数内部的所有枚举引用

### 步骤 3: 更新UI组件 ✅
**文件**: `src/components/SwitchRuleEditor.vue`

1. 更新导入：移除 `SwitchOperator`，添加 `ConditionOperator`
2. 更新 `operatorOptions` 数组中的枚举引用
3. 更新 `getOperatorLabel` 函数的参数类型
4. 更新 `isNoTargetOperator` 函数的参数类型和枚举引用
5. 更新模板中的类型引用

### 步骤 4: 更新测试文件 ✅
**文件**: `src/nodes/test/SwitchNode.test.ts`

1. 更新导入：移除 `SwitchOperator`，添加 `ConditionOperator`
2. 更新所有测试用例中的枚举引用

### 步骤 5: 运行测试验证 ✅
所有 342 个测试用例全部通过。

## 验证清单

- [x] `SwitchOperator` 枚举已删除
- [x] 所有 `SwitchOperator` 引用已替换为 `ConditionOperator`
- [x] 类型定义正确更新
- [x] 执行器功能正常
- [x] UI组件功能正常
- [x] 所有测试通过
