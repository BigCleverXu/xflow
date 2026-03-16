# 前端组件重构优化 Spec

## Why
根据组件分析报告，项目存在约29%的代码冗余率，主要集中在类型定义、验证函数、配置项和组件层面。需要按优先级进行重构以提升代码可维护性和开发效率。

## What Changes
- 提取公共类型定义（ValueSource接口）
- 合并重复的工具函数（dataTypeHelpers和typeUtils）
- 提取公共验证函数
- 提取公共配置项（operatorOptions）
- 创建可复用的基础组件

## Impact
- Affected specs: analyze-component-redundancy
- Affected code: 
  - src/types/model/node.ts（新增类型）
  - src/utils/dataTypeHelpers.ts（合并）
  - src/utils/validationUtils.ts（扩展）
  - src/config/nodeConstants.ts（扩展）
  - 6个使用ValueSource的组件
  - 4个编辑器组件

---

## ADDED Requirements

### Requirement: 提取公共类型定义
系统 SHALL 将重复定义的 ValueSource 接口提取到公共类型文件中。

#### Scenario: ValueSource接口统一
- **WHEN** 重构类型定义
- **THEN** 将 ValueSource 接口提取到 `src/types/model/node.ts`
- **AND** 更新以下组件的导入：
  - QueryParamsEditor.vue
  - HeadersEditor.vue
  - BodyParamsEditor.vue
  - ValueSourceSelector.vue
  - ConditionRuleEditor.vue
  - SwitchRuleEditor.vue

### Requirement: 合并重复工具函数
系统 SHALL 合并 dataTypeHelpers.ts 和 typeUtils.ts 中的重复定义。

#### Scenario: 类型标签映射合并
- **WHEN** 重构工具函数
- **THEN** 删除 typeUtils.ts 中重复的 TYPE_LABELS 定义
- **AND** 删除 dataTypeHelpers.ts 中重复的 TYPE_STYLES 定义（与TYPE_COLORS相同）
- **AND** 统一使用 dataTypeHelpers.ts 中的类型相关函数

### Requirement: 提取公共验证函数
系统 SHALL 将重复的验证函数提取到公共模块。

#### Scenario: 参数验证函数提取
- **WHEN** 重构验证逻辑
- **THEN** 在 validationUtils.ts 中添加以下函数：
  - `isDuplicateKey()`
  - `getKeyError()`
  - `getParamError()`
- **AND** 更新 QueryParamsEditor、HeadersEditor、BodyParamsEditor 使用公共函数

#### Scenario: 变量验证函数提取
- **WHEN** 重构变量验证逻辑
- **THEN** 在 validationUtils.ts 中添加以下函数：
  - `findDuplicatesInLevel()`
  - `findAllDuplicates()`
  - `findEmptyNames()`
- **AND** 更新编辑器组件使用公共函数

### Requirement: 提取公共配置项
系统 SHALL 将重复的配置项提取到公共配置文件。

#### Scenario: 操作符配置提取
- **WHEN** 重构条件编辑器
- **THEN** 在 nodeConstants.ts 中添加：
  - `OPERATOR_OPTIONS` 配置数组
  - `getFilteredOperatorOptions()` 函数
- **AND** 更新 ConditionRuleEditor、SwitchRuleEditor 使用公共配置

---

## MODIFIED Requirements
无

## REMOVED Requirements
无

---

## 附录：实施顺序

### 阶段一：类型和工具函数重构（P0）
1. 提取 ValueSource 接口
2. 合并 dataTypeHelpers 和 typeUtils
3. 提取验证函数到公共模块

### 阶段二：配置项重构（P1）
1. 提取 operatorOptions 配置
2. 提取 getFilteredOperatorOptions 函数

### 阶段三：组件重构（P2，后续）
1. 创建 BaseVariableItem 基础组件
2. 创建 BaseVariablesEditor 基础组件
3. 重构HTTP参数编辑器
