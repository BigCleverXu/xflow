# 代码全面清理计划

## 概述
对项目进行全面代码清理，删除未使用的导入、方法、类型定义，并优化重复定义的函数。

---

## 1. 未使用的导入语句清理

### 1.1 stores/flow.ts
- **位置**: 第2行
- **问题**: `watch` 被导入但从未使用
- **操作**: 移除 `watch` 导入

### 1.2 composables/useNodeConfig.ts
- **位置**: 第4行
- **问题**: `BodyParamMapping` 类型被导入但从未使用
- **操作**: 移除 `BodyParamMapping` 导入

### 1.3 stores/log.ts
- **位置**: 第3行
- **问题**: `LogEntryDetails` 应使用 `type` 导入
- **操作**: 改为 `type` 导入

---

## 2. 未使用的函数/方法清理

### 2.1 utils/typeConversion.ts
- **问题**: `getConvertedType` 函数未被使用
- **操作**: 删除该函数

### 2.2 utils/validationUtils.ts
- **问题**: `validateKeyValue` 函数未被使用
- **操作**: 删除该函数

### 2.3 composables/useNodeValidation.ts
- **问题**: `validateField` 和 `createNodeSchema` 内部函数被导出但未被外部使用
- **操作**: 移除这些函数的导出（保留内部使用）

### 2.4 utils/performanceMonitor.ts
- **问题**: `enable()` 和 `disable()` 方法从未被调用
- **操作**: 删除这两个方法，或评估是否需要实现自动启用逻辑

### 2.5 stores/log.ts
- **问题**: 以下导出方法未被使用：
  - `getLogsByNodeId`
  - `getLogsByNodeType`
  - `getLogsByCategory`
  - `getLogsByLevel`
  - `getLogsByTimeRange`
  - `searchLogs`
- **操作**: 删除这些未使用的方法

---

## 3. 未引用的类型定义清理

### 3.1 types/node/style.ts
- **问题**: `NodeIconName` 类型从未被引用
- **操作**: 删除该类型定义

### 3.2 components/ui/monaco-editor/types.ts
- **问题**: `SupportedLanguage` 类型被重复定义
- **操作**: 仅保留 `types.ts` 中的定义，删除其他文件中的重复定义：
  - completions.ts
  - editor-config.ts
  - languages.ts

---

## 4. 重复定义的函数优化

### 4.1 findDuplicates/findDuplicate 函数
- **涉及文件**:
  - InputVariablesEditor.vue (findDuplicatesInLevel)
  - OutputVariablesEditor.vue (findDuplicatesInLevel)
  - useNodeConfig.ts (findDuplicateVariableIds)
- **操作**: 将公共逻辑提取到 `src/utils/validationUtils.ts` 作为共享函数

### 4.2 findEmptyNames/findEmptyVariableIds 函数
- **涉及文件**:
  - InputVariablesEditor.vue (findEmptyNames)
  - OutputVariablesEditor.vue (findEmptyNames)
  - useNodeConfig.ts (findEmptyVariableIds)
- **操作**: 提取到 `src/utils/validationUtils.ts` 作为共享函数

### 4.3 getFilteredOperatorOptions 函数
- **涉及文件**:
  - ConditionRuleEditor.vue
  - SwitchRuleEditor.vue
- **操作**: 提取到 `src/utils/validationUtils.ts` 作为共享函数

### 4.4 createInputVariable/createOutputVariable 函数
- **涉及文件**:
  - InputVariablesEditor.vue
  - OutputVariablesEditor.vue
  - InputVariableItem.vue
- **操作**: 提取到 `src/utils/nodeUtils.ts` 作为共享函数

---

## 5. utils/nodeUtils.ts 优化

- **问题**: `getEditorLanguage` 可改为内部函数
- **操作**: 
  - 保留 `getEditorLanguage` 供内部使用
  - 评估是否可移除导出

---

## 执行顺序

1. 首先清理未使用的导入语句（低风险）
2. 删除未使用的函数和类型定义（低风险）
3. 统一重复定义的类型（中等风险）
4. 提取重复的函数到共享模块（需要更新引用）
5. 运行测试验证功能完整性

---

## 验证要求

清理完成后必须执行：
1. `pnpm run lint` - 代码检查
2. `pnpm run test` - 单元测试
3. 手动验证核心功能正常工作
