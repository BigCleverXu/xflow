# 输出节点变量选择器优化规格

## Why
当前输出节点变量选择器（OutputVariableItem.vue）的值来源选择交互与HTTP请求节点中请求体参数配置（ValueSourceSelector.vue）的交互逻辑不一致，用户体验不够统一。需要优化输出节点变量选择器，使其支持两种配置模式（固定值输入模式和上游节点属性选择模式），并提供清晰的模式切换控件，确保用户能够直观地在两种模式间切换。

## What Changes
- 重构 OutputVariableItem.vue 组件的值来源选择器部分
- 仿照 ValueSourceSelector.vue 的交互逻辑与视觉设计
- 新增模式切换按钮（固定值/节点属性）
- 优化上游节点层级选择列表的展示
- 改进固定值输入框的交互体验
- 保持与系统现有UI风格的一致性

## Impact
- Affected specs: 输出节点配置功能
- Affected code:
  - `src/components/OutputVariableItem.vue` - 主要修改文件
  - `src/components/OutputVariablesEditor.vue` - 可能需要微调

---

## ADDED Requirements

### Requirement: 双模式值来源选择器
系统 SHALL 为输出节点变量提供两种值来源配置模式：
- 固定值模式（fixed）：用户直接输入固定值
- 节点属性模式（node）：用户从上游节点中选择属性

#### Scenario: 切换到固定值模式
- **GIVEN** 用户正在配置输出变量
- **WHEN** 用户点击模式切换按钮切换到固定值模式
- **THEN** 系统显示固定值输入框，并隐藏上游节点选择器

#### Scenario: 切换到节点属性模式
- **GIVEN** 用户正在配置输出变量
- **WHEN** 用户点击模式切换按钮切换到节点属性模式
- **THEN** 系统显示上游节点属性选择器，并隐藏固定值输入框

### Requirement: 模式切换控件
系统 SHALL 提供清晰的模式切换控件：
- 左侧显示模式切换按钮，使用图标区分两种模式
- 固定值模式显示编辑图标（Edit），按钮背景为蓝色高亮
- 节点属性模式显示链接图标（Link），按钮背景为透明
- 点击按钮在两种模式间切换

#### Scenario: 模式切换按钮视觉反馈
- **GIVEN** 当前处于节点属性模式
- **WHEN** 用户查看模式切换按钮
- **THEN** 按钮显示链接图标，背景透明，边框为默认输入框颜色

#### Scenario: 固定值模式视觉反馈
- **GIVEN** 当前处于固定值模式
- **WHEN** 用户查看模式切换按钮
- **THEN** 按钮显示编辑图标，背景为蓝色浅色（bg-blue-50），边框为蓝色（border-blue-300）

### Requirement: 上游节点层级选择列表
系统 SHALL 提供上游节点层级选择列表：
- 使用 Popover 组件展示选择列表
- 第一级显示所有上游节点，按距离排序
- 第二级显示选中节点的输出属性
- 支持嵌套对象的层级展开
- 每个选项显示数据类型标签

#### Scenario: 选择上游节点属性
- **GIVEN** 用户处于节点属性模式
- **WHEN** 用户点击选择器打开 Popover
- **THEN** 显示上游节点列表，每个节点显示名称和数据类型标签

#### Scenario: 展开节点属性列表
- **GIVEN** 用户已打开上游节点选择 Popover
- **WHEN** 用户点击某个节点
- **THEN** 显示该节点的输出属性列表，支持继续展开嵌套对象

### Requirement: 固定值输入框
系统 SHALL 提供固定值输入框：
- 固定值模式下显示输入框
- 支持输入任意文本值
- 输入框高度与模式切换按钮一致（h-8）
- 支持清除已输入的值

#### Scenario: 输入固定值
- **GIVEN** 用户处于固定值模式
- **WHEN** 用户在输入框中输入文本
- **THEN** 系统保存该文本作为变量的固定值

### Requirement: 值来源显示
系统 SHALL 在选择器中清晰显示当前值来源：
- 固定值模式：显示输入的固定值（截断显示）
- 节点属性模式：显示"节点名.属性路径"格式
- 已选择值时，选择器边框变为蓝色，背景变为浅蓝色
- 提供清除按钮用于取消当前选择

#### Scenario: 显示已选择的节点属性
- **GIVEN** 用户已选择上游节点属性
- **WHEN** 用户查看选择器
- **THEN** 选择器显示"节点名.属性路径"格式，边框为蓝色，背景为浅蓝色

#### Scenario: 清除值来源
- **GIVEN** 用户已选择值来源
- **WHEN** 用户点击清除按钮
- **THEN** 清除当前值来源，恢复到默认状态

---

## MODIFIED Requirements

### Requirement: OutputVariableItem 组件布局
**现有需求**：OutputVariableItem 使用 Popover 进行值来源选择，选择器与变量名称、类型选择器在同一行
**修改后**：值来源选择器采用与 ValueSourceSelector 相同的布局，左侧为模式切换按钮，右侧为输入框或节点选择器

---

## REMOVED Requirements

### Requirement: 无
当前版本不删除任何现有功能，仅优化交互体验。
