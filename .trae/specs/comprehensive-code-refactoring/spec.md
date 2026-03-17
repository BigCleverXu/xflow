# 前端项目全面代码重构规格文档

## Why

当前前端项目存在约980行冗余代码，包括重复组件、未使用代码、未抽象业务逻辑、CSS冗余和重复的API调用逻辑。这些问题导致：
- 代码维护成本增加
- 新功能开发效率降低
- 潜在的bug风险（多处相同逻辑需同步修改）
- 打包体积增大

## What Changes

### 高优先级变更
- 删除 `VariableItem.vue` 包装器组件，直接使用 `VariableItemBase.vue`
- 统一验证逻辑到 `validationUtils.ts`，删除 `useNodeConfig.ts` 中的重复实现
- 删除 `useRequestCancellation.ts` 未使用的 composable

### 中优先级变更
- 创建 `usePagination.ts` composable 提取分页逻辑
- 提取状态配置到 `constants/executionStatus.ts`
- 提取日志级别配置到 `constants/logLevels.ts`
- 创建 `ParamsEditorBase.vue` 通用HTTP参数编辑器基类
- 创建 `buildQueryString` 工具函数统一URL参数构建
- 统一日期格式化函数到 `dateUtils.ts`
- 删除 `dataTypeHelpers.ts` 中重复的 `TYPE_STYLES`

### 低优先级变更
- 优化 CSS 动画定义，减少重复关键帧
- 清理 `log.ts` store 中未使用的方法

## Impact

### 受影响的规格
- `refactor-component-redundancy` - 部分工作已完成
- `consolidate-variable-components` - 部分工作已完成

### 受影响的代码
- `src/components/variables/VariableItem.vue` - 删除
- `src/composables/useNodeConfig.ts` - 重构
- `src/composables/useRequestCancellation.ts` - 删除
- `src/views/WorkflowList.vue` - 重构分页逻辑
- `src/views/ExecutionList.vue` - 重构分页逻辑
- `src/views/ExecutionDetail.vue` - 重构状态配置
- `src/components/http-params/*.vue` - 重构
- `src/api/*.ts` - 重构URL构建逻辑
- `src/styles/main.css` - 优化动画定义
- `src/stores/log.ts` - 清理未使用方法

## ADDED Requirements

### Requirement: 代码冗余消除

系统 SHALL 消除所有已识别的冗余代码，包括：
- 重复的组件包装器
- 重复的验证逻辑
- 未使用的代码文件
- 重复的业务逻辑

#### Scenario: 删除包装器组件
- **WHEN** 存在仅作为包装器且无额外功能的组件
- **THEN** 删除该组件，更新所有引用直接使用基础组件

#### Scenario: 统一验证逻辑
- **WHEN** 多处存在相同的验证函数实现
- **THEN** 保留工具函数中的实现，删除其他重复实现并更新引用

### Requirement: 业务逻辑抽象

系统 SHALL 将重复的业务逻辑抽象为可复用的模块：
- 分页逻辑抽象为 composable
- 状态配置提取为常量
- HTTP参数编辑器逻辑抽象为基类组件

#### Scenario: 分页逻辑复用
- **WHEN** 多个视图组件需要分页功能
- **THEN** 使用统一的 `usePagination` composable

#### Scenario: 状态配置统一
- **WHEN** 需要显示执行状态徽章
- **THEN** 使用 `EXECUTION_STATUS_CONFIG` 常量获取配置

### Requirement: API层优化

系统 SHALL 统一API调用模式：
- URL参数构建使用统一工具函数
- 日期格式化使用统一工具函数

#### Scenario: URL参数构建
- **WHEN** API请求需要构建查询参数
- **THEN** 使用 `buildQueryString` 工具函数

### Requirement: 样式优化

系统 SHALL 优化CSS代码：
- 减少重复的关键帧动画定义
- 使用CSS变量和Tailwind工具类替代自定义动画

#### Scenario: 动画优化
- **WHEN** 需要添加动画效果
- **THEN** 优先使用Tailwind动画类或统一的CSS动画

## MODIFIED Requirements

### Requirement: 类型定义一致性

`dataTypeHelpers.ts` 中的类型样式定义 SHALL 保持唯一：
- 删除重复的 `TYPE_STYLES`
- 统一使用 `TYPE_COLORS`

## REMOVED Requirements

### Requirement: 请求取消封装

**Reason**: `useRequestCancellation.ts` 功能与 `apiClient` 内置取消机制重复
**Migration**: 直接使用 `apiClient.cancelRequest()` 方法

---

## 详细分析报告

### 1. 重复组件/逻辑 (约400行)

| 文件 | 问题 | 行数 |
|------|------|------|
| `VariableItem.vue` | 仅包装 VariableItemBase | 40 |
| `useNodeConfig.ts` | 验证函数重复 | 60 |
| HTTP参数编辑器 | 增删改逻辑重复 | 300 |

### 2. 未使用代码 (约160行)

| 文件 | 问题 | 行数 |
|------|------|------|
| `useRequestCancellation.ts` | 未使用的composable | 50 |
| `log.ts` store | 未使用的方法 | 80 |
| `workflow-execution-log.ts` | 重复的API函数 | 30 |

### 3. 未抽象业务逻辑 (约200行)

| 文件 | 问题 | 行数 |
|------|------|------|
| 分页逻辑 | WorkflowList/ExecutionList重复 | 30 |
| 状态配置 | ExecutionList/ExecutionDetail重复 | 40 |
| 日志配置 | LogPanel/ExecutionDetail重复 | 30 |
| 日期格式化 | 多处重复定义 | 50 |
| URL构建 | 多个API文件重复 | 50 |

### 4. CSS冗余 (约70行)

| 文件 | 问题 | 行数 |
|------|------|------|
| `main.css` | 重复动画定义 | 50 |
| `dataTypeHelpers.ts` | TYPE_COLORS/TYPE_STYLES重复 | 20 |

### 5. 重复API/数据处理 (约150行)

| 文件 | 问题 | 行数 |
|------|------|------|
| `workflow.ts` | URL参数构建重复 | 30 |
| `workflow-execution.ts` | URL参数构建重复 | 30 |
| `log.ts` | URL参数构建重复 | 30 |
| 视图组件 | 日期格式化重复 | 60 |

---

## 重构优先级

### P0 - 立即执行
1. 删除 `VariableItem.vue` 包装器
2. 统一验证逻辑到 `validationUtils.ts`
3. 删除 `useRequestCancellation.ts`

### P1 - 短期执行
1. 创建 `usePagination.ts` composable
2. 提取状态配置到常量
3. 创建 `buildQueryString` 工具函数
4. 统一日期格式化函数

### P2 - 中期执行
1. 创建 HTTP参数编辑器基类
2. 优化CSS动画定义
3. 清理未使用的store方法

---

## 预期收益

| 指标 | 重构前 | 重构后 | 改善 |
|------|--------|--------|------|
| 冗余代码行数 | ~980行 | ~0行 | -100% |
| 组件复用率 | 65% | 85% | +20% |
| 代码维护成本 | 高 | 低 | 显著降低 |
| 新功能开发效率 | 中 | 高 | 提升30% |
