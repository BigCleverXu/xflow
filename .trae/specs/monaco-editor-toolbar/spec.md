# Monaco编辑器工具栏 Spec

## Why
当前Monaco编辑器组件缺少工具栏，用户无法快速执行格式化、最大化、撤销/重做等常用操作，降低了编辑效率和用户体验。添加功能完善的工具栏可以显著提升代码编辑的便捷性。

## What Changes
- 新增 `EditorToolbar.vue` 组件，提供完整的工具栏功能
- 扩展 `MonacoEditor.vue` 组件，集成工具栏并暴露必要的编辑器方法
- 新增工具栏相关的类型定义和配置
- 实现编辑器最大化/还原的全屏切换功能
- **MODIFIED**: 语言选择仅保留 JavaScript 和 JSON
- **MODIFIED**: 移除保存按钮
- **MODIFIED**: 字体大小调整改用数字输入框
- **FIXED**: 主题切换立即生效，无需两次点击

## Impact
- Affected specs: Monaco编辑器组件功能扩展
- Affected code: 
  - `src/components/ui/monaco-editor/MonacoEditor.vue`
  - `src/components/ui/monaco-editor/types.ts`
  - `src/components/ui/monaco-editor/EditorToolbar.vue`

## ADDED Requirements

### Requirement: 工具栏核心功能
系统 SHALL 提供Monaco编辑器工具栏，包含以下核心功能按钮。

#### Scenario: 代码格式化
- **WHEN** 用户点击格式化按钮
- **THEN** 系统自动格式化当前编辑器中的代码，显示加载状态，完成后提供成功提示

#### Scenario: 编辑器最大化
- **WHEN** 用户点击最大化按钮
- **THEN** 编辑器以平滑过渡动画全屏显示，工具栏按钮切换为还原图标
- **WHEN** 用户再次点击（还原按钮）
- **THEN** 编辑器恢复原始大小和位置

### Requirement: 工具栏扩展功能
系统 SHALL 提供以下扩展功能按钮。

#### Scenario: 撤销/重做操作
- **WHEN** 用户点击撤销按钮
- **THEN** 编辑器执行撤销操作，恢复到上一个编辑状态
- **WHEN** 用户点击重做按钮
- **THEN** 编辑器执行重做操作，恢复被撤销的操作
- **WHEN** 没有可撤销/重做的操作时
- **THEN** 对应按钮显示为禁用状态

#### Scenario: 语言选择
- **WHEN** 用户点击语言选择器
- **THEN** 显示支持的语言下拉列表（JavaScript、JSON）
- **WHEN** 用户选择某个语言
- **THEN** 编辑器切换到对应语言的语法高亮和智能提示

#### Scenario: 主题切换
- **WHEN** 用户点击主题切换按钮
- **THEN** 编辑器立即在亮色主题和暗色主题之间切换（只需点击一次）

#### Scenario: 字体大小调整
- **WHEN** 用户在字体大小输入框中输入数值
- **THEN** 编辑器字体大小更新为输入的值
- **WHEN** 输入的值小于最小值
- **THEN** 自动设置为最小值10px
- **WHEN** 输入的值大于最大值
- **THEN** 自动设置为最大值24px

### Requirement: 工具栏UI设计
系统 SHALL 遵循以下UI设计规范。

#### Scenario: 视觉风格
- **WHEN** 工具栏渲染时
- **THEN** 采用简洁现代的UI设计，与Monaco编辑器风格保持一致
- **THEN** 按钮配有直观的lucide-vue-next图标和悬停提示文本

#### Scenario: 布局响应
- **WHEN** 工具栏显示时
- **THEN** 工具栏固定在编辑器顶部
- **THEN** 支持响应式布局，在不同屏幕宽度下正常显示

#### Scenario: 按钮状态
- **WHEN** 按钮处于激活状态
- **THEN** 显示明显的视觉区分（如背景色变化）
- **WHEN** 按钮处于禁用状态
- **THEN** 显示为灰色且不可点击

### Requirement: 交互反馈
系统 SHALL 提供清晰的交互反馈。

#### Scenario: 点击反馈
- **WHEN** 用户点击任意按钮
- **THEN** 显示明确的视觉反馈（如按钮按下效果）

#### Scenario: 格式化状态
- **WHEN** 格式化操作进行中
- **THEN** 显示加载状态（如旋转图标）
- **WHEN** 格式化完成
- **THEN** 显示成功提示（使用vue-sonner toast）

#### Scenario: 最大化过渡
- **WHEN** 执行最大化/还原操作
- **THEN** 使用平滑的CSS过渡动画

### Requirement: 兼容性
系统 SHALL 确保跨浏览器兼容性。

#### Scenario: 浏览器支持
- **WHEN** 用户在Chrome、Firefox、Safari、Edge等主流现代浏览器中使用
- **THEN** 工具栏功能正常工作

#### Scenario: 性能影响
- **WHEN** 工具栏操作执行时
- **THEN** 不影响编辑器的核心功能和性能

## MODIFIED Requirements

### Requirement: 语言选择器选项
**原需求**: 支持 JavaScript、JSON、SQL、Mustache、纯文本
**新需求**: 仅支持 JavaScript 和 JSON

### Requirement: 字体大小调整方式
**原需求**: 使用增大/减小按钮
**新需求**: 使用数字输入框直接输入

### Requirement: 移除保存按钮
**原需求**: 包含保存按钮，触发save事件
**新需求**: 移除保存按钮

## REMOVED Requirements

### Requirement: 保存按钮
**Reason**: 保存功能由父组件通过v-model自动处理，工具栏中不需要额外的保存按钮
**Migration**: 无需迁移，移除即可
