# 开关节点功能优化 Spec

## Why
当前开关节点（switch-logic）功能过于简单，仅支持基础的属性配置和静态连接点，无法满足复杂的多条件分支场景。需要将其升级为支持多条件、动态连接点、条件组等高级功能的节点，使其成为条件节点的增强版本。

## What Changes
- 重构开关节点模型，支持动态输出连接点
- 创建专门的开关节点条件编辑器组件
- 实现条件优先级排序功能
- 添加默认连接点处理所有条件不满足的情况
- 支持条件组功能（嵌套 AND/OR 逻辑）
- 实现条件复制、粘贴功能
- 优化开关节点执行器逻辑

## Impact
- Affected specs: switch-logic 节点定义、节点执行器、节点配置面板
- Affected code: 
  - `src/nodes/logic/index.ts` - 开关节点模型
  - `src/nodes/executors/index.ts` - 开关节点执行器
  - `src/components/NodeConfig.vue` - 节点配置面板
  - `src/types/model/node.ts` - 类型定义（新增 SwitchRule、SwitchConditionGroup 类型）

## ADDED Requirements

### Requirement: 多条件设置功能
系统 SHALL 提供多条件设置功能，允许用户添加、编辑和删除多个条件表达式。

#### Scenario: 添加条件
- **WHEN** 用户点击"添加条件"按钮
- **THEN** 系统创建一个新的条件规则，包含默认的比较运算符和空的目标值

#### Scenario: 编辑条件
- **WHEN** 用户修改条件的源属性、运算符或目标值
- **THEN** 系统实时更新条件配置并刷新预览

#### Scenario: 删除条件
- **WHEN** 用户点击删除按钮
- **THEN** 系统移除该条件并重新计算连接点位置

### Requirement: 动态连接点渲染
系统 SHALL 根据设置的条件数量动态渲染相应数量的输出连接点。

#### Scenario: 条件增加时
- **WHEN** 用户添加新条件
- **THEN** 系统在节点右侧创建新的输出连接点，并自动调整其他连接点位置保持布局美观

#### Scenario: 条件删除时
- **WHEN** 用户删除条件
- **THEN** 系统移除对应的输出连接点，并自动调整剩余连接点位置

#### Scenario: 条件重排序时
- **WHEN** 用户调整条件优先级顺序
- **THEN** 系统重新排列连接点位置以匹配新的顺序

### Requirement: 比较运算符支持
系统 SHALL 支持常见的比较运算符进行条件判断。

#### Scenario: 可用运算符
- **WHEN** 用户配置条件
- **THEN** 系统提供以下运算符选项：
  - 等于 (==)
  - 不等于 (!=)
  - 大于 (>)
  - 小于 (<)
  - 大于等于 (>=)
  - 小于等于 (<=)
  - 包含 (contains)
  - 不包含 (not contains)
  - 为空 (is empty)
  - 不为空 (is not empty)
  - 正则匹配 (regex)

### Requirement: 条件优先级排序
系统 SHALL 允许用户调整条件的执行顺序。

#### Scenario: 上移条件
- **WHEN** 用户点击条件的上移按钮
- **THEN** 该条件与上一条件交换位置，连接点位置同步更新

#### Scenario: 下移条件
- **WHEN** 用户点击条件的下移按钮
- **THEN** 该条件与下一条件交换位置，连接点位置同步更新

### Requirement: 默认连接点
系统 SHALL 提供默认连接点，用于处理所有条件均不满足的情况。

#### Scenario: 默认输出
- **WHEN** 流程执行时所有条件均不满足
- **THEN** 数据从默认连接点输出

#### Scenario: 默认连接点标识
- **WHEN** 用户查看开关节点
- **THEN** 默认连接点显示为灰色，标签为"默认"或"default"

### Requirement: 条件复制粘贴
系统 SHALL 提供条件复制、粘贴功能，提高多条件配置效率。

#### Scenario: 复制条件
- **WHEN** 用户点击条件的复制按钮
- **THEN** 系统将该条件复制到剪贴板

#### Scenario: 粘贴条件
- **WHEN** 用户点击粘贴按钮且剪贴板中有有效条件
- **THEN** 系统在条件列表末尾添加复制的条件

### Requirement: 条件组功能
系统 SHALL 支持条件组功能，允许创建条件的嵌套组合（AND/OR 逻辑）。

#### Scenario: 创建条件组
- **WHEN** 用户选择多个条件并点击"创建组"
- **THEN** 系统将选中的条件组合为一个条件组，组内使用统一的逻辑关系（AND/OR）

#### Scenario: 条件组逻辑切换
- **WHEN** 用户切换条件组的逻辑关系
- **THEN** 组内所有条件使用新的逻辑关系进行判断

#### Scenario: 嵌套条件组
- **WHEN** 用户在条件组内创建子条件组
- **THEN** 系统支持最多 3 层嵌套的条件组结构

### Requirement: 开关节点执行器
系统 SHALL 提供开关节点执行器，按条件优先级顺序评估并返回匹配的输出端口。

#### Scenario: 条件匹配
- **WHEN** 流程执行到开关节点
- **THEN** 系统按优先级顺序评估条件，返回第一个匹配条件的输出端口索引

#### Scenario: 无匹配条件
- **WHEN** 所有条件均不满足
- **THEN** 系统返回默认输出端口索引

### Requirement: 界面响应优化
系统 SHALL 保证节点在条件数量变化时界面响应流畅。

#### Scenario: 批量更新
- **WHEN** 用户连续添加或删除多个条件
- **THEN** 系统使用防抖机制，避免频繁重绘

#### Scenario: 连接点位置计算
- **WHEN** 条件数量变化
- **THEN** 系统在 100ms 内完成连接点位置重新计算和渲染

## MODIFIED Requirements

### Requirement: 开关节点模型
开关节点模型 SHALL 继承 BaseNodeModel，实现动态连接点生成逻辑。

**原有实现**：
- 静态属性：property、cases（字符串格式）
- 无动态连接点

**修改后**：
- 属性：switchRules（SwitchRule 数组）、enableDefaultOutput（布尔值）
- 动态连接点：每个条件对应一个输出连接点，额外一个默认连接点

### Requirement: 节点配置面板
节点配置面板 SHALL 为开关节点提供专用的条件编辑器。

**原有实现**：
- 使用通用的文本输入框配置 cases 属性

**修改后**：
- 使用专用的 SwitchRuleEditor 组件配置条件规则
- 支持条件可视化编辑、排序、分组

## REMOVED Requirements

### Requirement: 旧的 cases 属性
**Reason**: 使用新的 switchRules 数组结构替代，提供更灵活的条件配置
**Migration**: 现有的 cases JSON 字符串将被转换为 switchRules 数组格式
