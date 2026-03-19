# JSON编辑器组件集成上游节点引用功能 Spec

## Why
当前Monaco编辑器组件虽然功能完善，但缺少对上游节点属性的快速引用能力。用户在编写JSON配置时，需要手动输入节点引用路径，容易出错且效率低下。通过集成UpstreamNodeSelector组件，可以提供可视化的节点选择界面，自动插入正确的节点路径，提升用户体验和开发效率。

## What Changes
- 创建新的 `JsonEditorWithRef.vue` 组件，组合 MonacoEditor 和 UpstreamNodeSelector
- 在编辑器工具栏中添加"引用上游节点"按钮，符合现有UI设计规范
- 实现节点路径选择后的自动插入功能
- 添加必要的类型定义和错误处理
- 确保组件交互流畅，包括按钮反馈、动画效果等

## Impact
- Affected specs: 无
- Affected code:
  - 新增: `src/components/ui/monaco-editor/JsonEditorWithRef.vue`
  - 可能修改: `src/components/ui/monaco-editor/index.ts` (导出新组件)
  - 可能修改: `src/components/ui/monaco-editor/EditorToolbar.vue` (添加引用按钮槽位)

## ADDED Requirements

### Requirement: JSON编辑器组件集成上游节点引用
系统应提供一个集成了上游节点引用功能的JSON编辑器组件。

#### Scenario: 用户点击引用按钮
- **WHEN** 用户点击工具栏中的"引用上游节点"按钮
- **THEN** 系统应显示UpstreamNodeSelector弹出框，展示所有已连接的上游节点及其属性层级结构

#### Scenario: 用户选择节点路径
- **WHEN** 用户在UpstreamNodeSelector中选择一个节点或属性路径
- **THEN** 系统应将选中的节点路径字符串插入到编辑器当前光标位置
- **AND** 弹出框应自动关闭
- **AND** 编辑器应保持焦点状态

#### Scenario: 无上游节点时
- **WHEN** 当前节点没有连接任何上游节点
- **THEN** UpstreamNodeSelector应显示"暂无上游节点，请先连接上游节点"的提示信息

#### Scenario: 组件属性配置
- **GIVEN** 组件接收必要的props配置
- **WHEN** 父组件传入 `lf` (LogicFlow实例)、`nodeId` (当前节点ID)等参数
- **THEN** 组件应正确初始化并获取上游节点数据

### Requirement: 工具栏按钮设计
系统应在编辑器工具栏中提供符合现有UI规范的引用按钮。

#### Scenario: 按钮显示
- **WHEN** 编辑器工具栏渲染时
- **THEN** 应显示一个带有合适图标的引用按钮
- **AND** 按钮样式应与现有工具栏按钮一致

#### Scenario: 按钮交互
- **WHEN** 用户点击引用按钮
- **THEN** 按钮应有视觉反馈
- **AND** 应触发UpstreamNodeSelector的显示

### Requirement: 节点路径插入功能
系统应支持将选中的节点路径插入到编辑器指定位置。

#### Scenario: 插入路径格式
- **WHEN** 用户选择一个节点
- **THEN** 应插入格式为 `{{nodeId}}` 的引用字符串

#### Scenario: 插入属性路径格式
- **WHEN** 用户选择一个节点的属性
- **THEN** 应插入格式为 `{{nodeId.propertyPath}}` 的引用字符串

#### Scenario: 光标位置处理
- **WHEN** 路径插入完成后
- **THEN** 光标应定位在插入内容之后
- **AND** 编辑器应保持焦点

### Requirement: 组件代码规范
组件代码应遵循项目现有规范。

#### Scenario: 类型定义
- **WHEN** 组件开发时
- **THEN** 应提供完整的TypeScript类型定义
- **AND** Props和Emits应有明确的类型声明

#### Scenario: 错误处理
- **WHEN** 组件运行时发生错误
- **THEN** 应有适当的错误处理机制
- **AND** 不应导致应用崩溃

#### Scenario: 代码注释
- **WHEN** 编写组件代码时
- **THEN** 关键逻辑应有必要的注释说明
