# 前端组件分析与代码冗余评估 Spec

## Why
项目在快速迭代过程中积累了大量重复代码和冗余组件，导致维护成本增加、代码可读性下降、打包体积膨胀。需要系统性分析并识别重复组件和代码冗余问题，为后续重构提供依据。

## What Changes
- 建立完整的组件清单及依赖关系图
- 识别并分类重复组件和代码冗余
- 提供组件复用率统计数据
- 提供代码冗余率分析报告
- 给出重构优先级建议

## Impact
- Affected specs: 无直接影响，为后续重构任务提供输入
- Affected code: 全部前端组件和工具函数

---

## ADDED Requirements

### Requirement: 组件清单与依赖关系
系统 SHALL 提供完整的前端组件清单，包括：
- 业务组件列表（src/components/）
- UI基础组件列表（src/components/ui/）
- 视图组件列表（src/views/）
- 组件依赖关系图

#### Scenario: 组件分类统计
- **WHEN** 分析组件目录结构
- **THEN** 生成分类统计报告：
  - 业务组件：27个
  - UI基础组件：约70个（shadcn-vue组件库）
  - 视图组件：4个
  - 节点模型：8个

---

### Requirement: 重复组件识别
系统 SHALL 识别功能相似或重复的组件，并评估其重复程度。

#### Scenario: 变量编辑器组件重复
- **WHEN** 分析变量编辑相关组件
- **THEN** 识别以下重复组件组：

| 组件名 | 功能 | 重复度 | 重复代码行数 |
|--------|------|--------|--------------|
| InputVariableItem.vue | 输入变量项编辑 | 基准 | - |
| InputNodeVariableItem.vue | 带节点引用的输入变量项 | 75% | ~80行 |
| OutputVariableItem.vue | 输出变量项编辑 | 70% | ~120行 |

**重复代码特征**：
- `updateType()` 函数完全相同
- `toggleRequired()` 函数完全相同
- `updateChild()`/`deleteChild()` 模式相同
- 类型选择下拉框模板相同
- 验证逻辑相同

#### Scenario: 编辑器容器组件重复
- **WHEN** 分析编辑器容器组件
- **THEN** 识别以下重复：

| 组件名 | 功能 | 重复度 | 重复代码行数 |
|--------|------|--------|--------------|
| InputVariablesEditor.vue | 输入变量编辑器 | 基准 | - |
| OutputVariablesEditor.vue | 输出变量编辑器 | 65% | ~50行 |
| OutputPropertiesEditor.vue | 输出属性编辑器 | 60% | ~45行 |
| OutputTypeEditor.vue | 输出类型编辑器 | 55% | ~40行 |

**重复代码特征**：
- `findDuplicatesInLevel()` 函数完全相同
- `findAllDuplicates()` 函数完全相同
- `findEmptyNames()` 函数完全相同
- 添加/更新/删除操作模式相同
- 空状态UI模板相同

#### Scenario: HTTP参数编辑器重复
- **WHEN** 分析HTTP参数编辑组件
- **THEN** 识别以下重复：

| 组件名 | 功能 | 重复度 | 重复代码行数 |
|--------|------|--------|--------------|
| QueryParamsEditor.vue | URL参数编辑 | 基准 | - |
| HeadersEditor.vue | 请求头编辑 | 45% | ~60行 |
| BodyParamsEditor.vue | 请求体编辑 | 50% | ~70行 |

**重复代码特征**：
- `isDuplicateKey()` 函数相同
- `getKeyError()` 函数相同
- `getParamError()` 函数相同
- 表格布局模板相似
- 移动端适配模板相似

#### Scenario: 条件规则编辑器重复
- **WHEN** 分析条件规则编辑组件
- **THEN** 识别以下重复：

| 组件名 | 功能 | 重复度 | 重复代码行数 |
|--------|------|--------|--------------|
| ConditionRuleEditor.vue | 条件规则编辑 | 基准 | - |
| SwitchRuleEditor.vue | 开关规则编辑 | 60% | ~150行 |

**重复代码特征**：
- `operatorOptions` 配置相同
- `getFilteredOperatorOptions()` 函数相同
- `getSourceDisplay()`/`getTargetDisplay()` 函数相同
- `getOperatorLabel()` 函数相同
- `isNoTargetOperator()` 函数相同
- ValueSource转换逻辑相同

---

### Requirement: 代码冗余识别
系统 SHALL 识别非组件级别的代码冗余，包括工具函数、类型定义、业务逻辑等。

#### Scenario: 类型标签映射冗余
- **WHEN** 分析工具函数文件
- **THEN** 识别以下冗余：

**文件**: `src/utils/dataTypeHelpers.ts` 和 `src/utils/typeUtils.ts`

```typescript
// dataTypeHelpers.ts - 定义了 TYPE_LABELS
const TYPE_LABELS: Record<DataType, string> = { ... }

// typeUtils.ts - 也定义了 TYPE_LABELS（内容不同）
const TYPE_LABELS: Record<DataType, string> = { ... }

// dataTypeHelpers.ts - TYPE_COLORS 和 TYPE_STYLES 完全相同
const TYPE_COLORS: Record<DataType, string> = { ... }
const TYPE_STYLES: Record<DataType, string> = { ... }  // 完全重复！
```

**冗余程度**: TYPE_COLORS 和 TYPE_STYLES 100%相同，应合并

#### Scenario: ValueSource接口重复定义
- **WHEN** 分析组件接口定义
- **THEN** 识别 ValueSource 接口在以下位置重复定义：

| 文件 | 行数 |
|------|------|
| QueryParamsEditor.vue | 19-24 |
| HeadersEditor.vue | 35-40 |
| BodyParamsEditor.vue | 25-30 |
| ValueSourceSelector.vue | 23-30 |
| ConditionRuleEditor.vue | 31-37 |
| SwitchRuleEditor.vue | 35-41 |

**建议**: 提取到 `src/types/model/node.ts` 或创建 `src/types/common.ts`

#### Scenario: 验证函数重复
- **WHEN** 分析验证逻辑
- **THEN** 识别以下重复验证函数：

| 函数名 | 出现位置 | 重复次数 |
|--------|----------|----------|
| `isDuplicateKey()` | QueryParamsEditor, HeadersEditor, BodyParamsEditor | 3 |
| `getKeyError()` | QueryParamsEditor, HeadersEditor, BodyParamsEditor | 3 |
| `getParamError()` | QueryParamsEditor, HeadersEditor, BodyParamsEditor | 3 |
| `findDuplicatesInLevel()` | InputVariablesEditor, OutputVariablesEditor, OutputPropertiesEditor, OutputTypeEditor | 4 |
| `findAllDuplicates()` | InputVariablesEditor, OutputVariablesEditor, OutputPropertiesEditor, OutputTypeEditor | 4 |
| `findEmptyNames()` | InputVariablesEditor, OutputVariablesEditor, OutputTypeEditor | 3 |

**建议**: 提取到 `src/utils/validationUtils.ts`

#### Scenario: 操作符选项配置重复
- **WHEN** 分析条件编辑器
- **THEN** 识别 operatorOptions 在以下位置重复：

| 文件 | 配置项数量 |
|------|------------|
| ConditionRuleEditor.vue | 10项 |
| SwitchRuleEditor.vue | 10项（完全相同） |

**建议**: 提取到 `src/config/nodeConstants.ts` 或 `src/config/conditionConfig.ts`

---

### Requirement: 组件复用率统计
系统 SHALL 提供组件复用率统计数据。

#### Scenario: 复用率计算
- **WHEN** 分析组件引用关系
- **THEN** 生成复用率报告：

| 组件类别 | 总数 | 被复用数 | 复用率 |
|----------|------|----------|--------|
| UI基础组件 | 70 | 45 | 64% |
| 业务组件 | 27 | 12 | 44% |
| 公共组件 | 5 | 5 | 100% |

**高复用组件**（被引用≥3次）：
1. `ValueSourceSelector.vue` - 6次引用
2. `UpstreamNodeSelector.vue` - 4次引用
3. `Button.vue` - 所有组件
4. `Input.vue` - 大部分表单组件
5. `Select`系列组件 - 大部分选择器组件

**低复用组件**（仅被引用1次）：
1. `InputVariablesDialog.vue`
2. `ExecutionInfoDialog.vue`
3. `LogDetailDialog.vue`
4. `RetryCountField.vue`
5. `UrlFieldSelector.vue`

---

### Requirement: 代码冗余率分析
系统 SHALL 提供代码冗余率分析报告。

#### Scenario: 冗余率统计
- **WHEN** 统计重复代码
- **THEN** 生成冗余率报告：

| 类别 | 总代码行数 | 冗余代码行数 | 冗余率 |
|------|------------|--------------|--------|
| 变量编辑器组件 | ~1500 | ~450 | 30% |
| HTTP参数编辑器 | ~1400 | ~350 | 25% |
| 条件规则编辑器 | ~1000 | ~300 | 30% |
| 工具函数 | ~200 | ~50 | 25% |
| 类型定义 | ~150 | ~80 | 53% |
| **总计** | **~4250** | **~1230** | **29%** |

---

### Requirement: 影响评估
系统 SHALL 评估代码冗余对项目的影响。

#### Scenario: 可维护性影响
- **WHEN** 需要修改共享功能
- **THEN** 当前需要修改多个文件：
  - 修改变量验证逻辑：需修改4个编辑器组件
  - 修改操作符选项：需修改2个规则编辑器
  - 修改类型标签：需修改2个工具文件
  - 修改ValueSource接口：需修改6个组件

#### Scenario: 性能影响
- **WHEN** 打包项目
- **THEN** 冗余代码导致：
  - 预估额外打包体积：~50KB（gzip后约15KB）
  - 首屏加载时间增加：约100ms
  - 开发时热更新速度下降

#### Scenario: 开发效率影响
- **WHEN** 开发新功能
- **THEN** 冗余代码导致：
  - 新增类似组件时复制粘贴而非复用
  - Bug修复需要多处同步修改
  - 代码审查工作量增加
  - 新成员理解代码难度增加

---

## MODIFIED Requirements
无

## REMOVED Requirements
无

---

## 附录：重构建议优先级

### 高优先级（P0）
1. **提取 ValueSource 接口** - 影响6个组件
2. **合并 dataTypeHelpers 和 typeUtils** - 消除TYPE_LABELS/TYPE_COLORS重复
3. **提取验证函数到公共模块** - 消除~150行重复代码

### 中优先级（P1）
1. **创建 BaseVariableItem 基础组件** - 统一变量项编辑逻辑
2. **创建 BaseVariablesEditor 基础组件** - 统一编辑器容器逻辑
3. **提取 operatorOptions 配置** - 统一条件操作符配置

### 低优先级（P2）
1. **重构HTTP参数编辑器** - 使用组合式函数统一逻辑
2. **重构条件规则编辑器** - 提取共享组件和逻辑
3. **优化UI组件复用** - 识别可合并的UI组件
