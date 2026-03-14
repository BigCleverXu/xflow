# NodeConfig.vue 优化规格

## Why
NodeConfig.vue 文件当前约 622 行代码，存在以下问题：
1. 单文件职责过多，包含多种节点类型的配置逻辑，难以维护
2. 表单校验使用自定义逻辑，未充分利用 shadcn-vue Form 组件的实时校验能力
3. 条件渲染逻辑复杂，代码可读性差

## What Changes
- 将节点配置表单按功能模块拆分为独立子组件
- 集成 shadcn-vue Form 组件与 vee-validate + zod 实现实时表单校验
- 优化代码结构，提高可维护性和复用性

## Impact
- Affected specs: 节点配置功能
- Affected code: 
  - `src/components/NodeConfig.vue`
  - `src/composables/useNodeValidation.ts`
  - 新增多个配置子组件

## ADDED Requirements

### Requirement: 模块化组件拆分
系统 SHALL 将 NodeConfig.vue 拆分为以下独立组件：

#### Scenario: 组件拆分结构
- **WHEN** 进行代码重构时
- **THEN** 创建以下组件结构：
  - `NodeConfigHeader.vue` - 头部区域（节点名称、类型、帮助提示）
  - `NodeConfigFooter.vue` - 底部操作区域（保存、取消按钮）
  - `NodeNameField.vue` - 节点名称输入字段
  - `OutputConfigSection.vue` - 输出配置区域（数据类型选择、输出属性编辑）
  - `NodeConfigFields.vue` - 动态配置字段渲染器
  - `ConfigSection.vue` - 通用配置区块包装组件

### Requirement: 实时表单校验
系统 SHALL 使用 shadcn-vue Form 组件实现实时表单校验：

#### Scenario: 字段实时校验
- **WHEN** 用户在表单字段中输入或修改内容
- **THEN** 系统立即进行校验并显示错误信息
- **AND** 错误信息显示在对应字段下方
- **AND** 保存按钮在校验失败时禁用

#### Scenario: 必填字段校验
- **WHEN** 必填字段为空或仅包含空白字符
- **THEN** 显示"此字段为必填项"错误提示

#### Scenario: 节点名称校验
- **WHEN** 节点名称不符合规范
- **THEN** 显示相应错误提示：
  - 空值：显示"节点key名称为必填属性，请补充完整"
  - 超过50字符：显示"节点名称不能超过50个字符"

#### Scenario: URL字段校验
- **WHEN** URL字段格式不正确
- **THEN** 显示"请输入有效的URL地址"错误提示

### Requirement: 表单字段类型支持
系统 SHALL 支持以下字段类型的校验：

#### Scenario: 文本字段校验
- **WHEN** 字段类型为 text
- **THEN** 支持必填、长度限制校验

#### Scenario: 数字字段校验
- **WHEN** 字段类型为 number
- **THEN** 支持必填、数值范围校验

#### Scenario: 选择字段校验
- **WHEN** 字段类型为 select
- **THEN** 支持必填校验

#### Scenario: 代码编辑器字段校验
- **WHEN** 字段类型为 textarea（Monaco Editor）
- **THEN** 支持必填、JSON格式校验（如适用）

### Requirement: 错误提示展示
系统 SHALL 提供清晰的错误提示展示：

#### Scenario: 单字段错误展示
- **WHEN** 单个字段校验失败
- **THEN** 在字段下方显示红色错误文本
- **AND** 输入框添加红色边框高亮

#### Scenario: 多字段错误展示
- **WHEN** 多个字段同时校验失败
- **THEN** 所有错误字段同时显示错误信息
- **AND** 页面滚动至第一个错误字段位置

#### Scenario: 类型不匹配警告
- **WHEN** 前置节点输出类型与当前节点期望类型不匹配
- **THEN** 显示黄色警告提示框
- **AND** 允许用户继续保存配置

## MODIFIED Requirements

### Requirement: 保留现有功能
系统 SHALL 在重构后保留所有现有功能：

- 开始节点的输入变量编辑
- 结束节点的输出变量编辑
- 条件节点的规则编辑
- 开关节点的规则编辑
- HTTP节点的参数配置
- 序列化节点的配置
- 延迟节点的配置
- 类型匹配警告功能
- 节点帮助提示功能

### Requirement: 保持API兼容性
系统 SHALL 保持组件对外接口不变：

- Props: `node`, `lf`, `open`, `disabled`
- Events: `close`, `update`, `save`
