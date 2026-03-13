# HTTP请求节点重试次数配置功能 Spec

## Why
当前HTTP请求节点在请求失败时没有重试机制，用户无法配置重试策略。在网络不稳定或服务暂时不可用的情况下，缺少重试功能会导致工作流执行失败，影响系统的可靠性和用户体验。

## What Changes
- 在HTTP请求节点配置中添加重试次数配置项
- 使用shadcn-vue的NumberField组件作为重试次数输入控件
- 在数值输入框左右两侧添加减号(-)和加号(+)按钮
- 实现数值验证功能，确保输入值为非负整数
- 在后端执行器中实现重试逻辑
- 添加单元测试覆盖重试功能

## Impact
- Affected specs: HTTP请求节点配置、HTTP请求执行逻辑
- Affected code:
  - `src/components/ui/number-field/` (新增组件)
  - `src/config/nodeConfigSchemas.ts` (添加retry字段配置)
  - `src/config/httpConfig.ts` (添加默认重试次数常量)
  - `src/components/NodeConfig.vue` (添加重试次数配置UI)
  - `backend/src/modules/workflow/executors/nodes/http-node.executor.ts` (实现重试逻辑)
  - `src/types/model/node.ts` (可能需要添加类型定义)

## ADDED Requirements

### Requirement: 重试次数配置UI
系统应提供重试次数配置界面，允许用户为HTTP请求节点设置重试次数。

#### Scenario: 显示重试次数配置项
- **WHEN** 用户打开HTTP请求节点的配置面板
- **THEN** 在节点配置区域显示"重试次数"配置项

#### Scenario: 使用NumberField组件
- **WHEN** 用户查看重试次数配置项
- **THEN** 使用shadcn-vue的NumberField组件作为输入控件
- **AND** 输入框左侧显示减号(-)按钮
- **AND** 输入框右侧显示加号(+)按钮

#### Scenario: 数值范围限制
- **WHEN** 用户调整重试次数
- **THEN** 最小值为0
- **AND** 只允许输入非负整数

### Requirement: 数值验证
系统应验证重试次数输入值的有效性。

#### Scenario: 有效输入
- **WHEN** 用户输入0或正整数
- **THEN** 输入值被接受
- **AND** 不显示错误提示

#### Scenario: 无效输入处理
- **WHEN** 用户输入负数或非整数
- **THEN** 显示错误提示"重试次数必须为非负整数"
- **AND** 阻止保存配置

### Requirement: 重试执行逻辑
系统应在HTTP请求失败时按照配置的次数进行自动重试。

#### Scenario: 无重试配置
- **WHEN** HTTP请求失败且重试次数为0
- **THEN** 直接返回失败结果
- **AND** 不执行重试

#### Scenario: 执行重试
- **WHEN** HTTP请求失败且重试次数大于0
- **THEN** 按配置次数依次重试
- **AND** 每次重试前记录日志
- **AND** 任一次重试成功则返回成功结果

#### Scenario: 重试全部失败
- **WHEN** 所有重试均失败
- **THEN** 返回最后一次请求的错误信息
- **AND** 记录所有重试的日志

### Requirement: UI风格一致性
重试次数配置UI应与现有界面风格保持一致。

#### Scenario: 样式匹配
- **WHEN** 重试次数配置项渲染
- **THEN** 使用与其他配置项相同的卡片样式
- **AND** 使用相同的标签和布局格式
- **AND** 交互响应及时流畅

## MODIFIED Requirements
无

## REMOVED Requirements
无
