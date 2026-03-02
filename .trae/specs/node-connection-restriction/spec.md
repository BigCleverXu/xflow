# 全局节点连接限制规则 Spec

## Why

当前工作流编辑器缺乏对节点连接方向和流向的严格限制，用户可以任意连接两个节点，导致工作流逻辑混乱：
- 节点可以从任意方向连接（左侧连左侧、右侧连右侧等）
- 连接没有遵循"从左到右"的流程逻辑
- 开始节点可以被连接到其他节点（应该只有出站）
- 结束节点可以接受来自其他节点的连接（应该只有入站）

需要实施统一的连接规则，确保工作流呈现清晰的从左到右的执行顺序。

## What Changes

- 引入锚点类型验证机制：左侧锚点为 `input`（入站），右侧锚点为 `output`（出站）
- 实现连接流向限制：仅允许 `output → input` 的连接方向
- 限制开始节点：仅配置 `output` 锚点，禁止入站连接
- 限制结束节点：仅配置 `input` 锚点，禁止出站连接
- 添加连接验证反馈：不合法连接显示错误提示并阻止连接创建

## Impact

- Affected specs: 全局工作流编辑功能
- Affected code: 
  - `src/utils/flowUtils.ts` - 连接验证逻辑
  - `src/composables/useLogicFlow.ts` - 连接事件处理
  - `src/nodes/base/StartNodeModel.ts` - 开始节点锚点配置
  - `src/nodes/base/EndNodeModel.ts` - 结束节点锚点配置

## ADDED Requirements

### Requirement: 节点锚点方向规范

所有节点的锚点必须遵循统一的布局标准：
- 左侧锚点（`x - width/2`）：类型为 `input`，表示入站连接区域
- 右侧锚点（`x + width/2`）：类型为 `output`，表示出站连接区域

#### Scenario: 常规节点锚点配置
- **WHEN** 节点模型调用 `getDefaultAnchor()` 方法
- **THEN** 返回的锚点数组中，左侧锚点 type 为 `'input'`，右侧锚点 type 为 `'output'`

### Requirement: 连接流向限制

节点连接必须遵循从左到右的单向流动规则。

#### Scenario: 合法的连接操作
- **WHEN** 用户从节点的右侧锚点（output）拖拽连线到另一节点的左侧锚点（input）
- **THEN** 连接成功创建，连线正常显示

#### Scenario: 非法的连接操作 - 右侧连右侧
- **WHEN** 用户从节点的右侧锚点（output）尝试连接另一节点的右侧锚点（output）
- **THEN** 连接被阻止，显示错误提示"连接方向错误：出站锚点不能连接到出站锚点"

#### Scenario: 非法的连接操作 - 左侧连左侧
- **WHEN** 用户从节点的左侧锚点（input）尝试连接另一节点的左侧锚点（input）
- **THEN** 连接被阻止，显示错误提示"连接方向错误：入站锚点不能连接到入站锚点"

#### Scenario: 非法的连接操作 - 左侧连右侧
- **WHEN** 用户从节点的左侧锚点（input）尝试连接另一节点的右侧锚点（output）
- **THEN** 连接被阻止，显示错误提示"连接方向错误：入站锚点不能连接到出站锚点"

### Requirement: 开始节点特殊限制

开始节点作为工作流的起点，只能有出站连接，禁止入站连接。

#### Scenario: 开始节点锚点配置
- **WHEN** 开始节点模型初始化
- **THEN** 仅返回右侧 `output` 类型的锚点，无 `input` 类型锚点

#### Scenario: 尝试连接开始节点
- **WHEN** 用户尝试从其他节点的锚点连接到开始节点的锚点
- **THEN** 连接被阻止，显示错误提示"开始节点不能接受入站连接"

### Requirement: 结束节点特殊限制

结束节点作为工作流的终点，只能接受入站连接，禁止出站连接。

#### Scenario: 结束节点锚点配置
- **WHEN** 结束节点模型初始化
- **THEN** 仅返回左侧 `input` 类型的锚点，无 `output` 类型锚点

#### Scenario: 尝试从结束节点连接
- **WHEN** 用户尝试从结束节点的锚点连接到其他节点的锚点
- **THEN** 连接被阻止，显示错误提示"结束节点不能创建出站连接"

## MODIFIED Requirements

### Requirement: 边连接验证

现有 `validateEdgeConnection` 函数需要扩展，增加锚点类型验证逻辑。

#### Scenario: 验证连接合法性
- **WHEN** 用户创建新连接时（`edge:add` 事件触发）
- **THEN** 系统先验证锚点类型兼容性，再验证数据类型兼容性
- **AND** 如果锚点类型不兼容，阻止连接创建并显示错误提示
- **AND** 如果仅数据类型不匹配，显示警告但仍允许连接

## REMOVED Requirements

无
