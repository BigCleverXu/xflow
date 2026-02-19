# 请求头编辑器表格化显示 Spec

## Why
当前请求头编辑器使用卡片列表方式显示，占用空间较大，且不便于快速浏览和对比多个请求头。使用表格方式显示可以更紧凑、更直观地展示请求头数据，提升用户体验。

## What Changes
- 新增 shadcn-vue Table 组件
- 重构 HeadersEditor.vue 使用表格布局显示请求头
- 重构 HeaderItem.vue 为表格行组件

## Impact
- Affected specs: HTTP请求节点配置功能
- Affected code: 
  - `src/components/ui/table/` (新增)
  - `src/components/HeadersEditor.vue` (修改)
  - `src/components/HeaderItem.vue` (修改)

## ADDED Requirements

### Requirement: 表格化请求头显示
系统应使用表格方式显示请求头列表，提供更紧凑直观的数据展示。

#### Scenario: 表格布局
- **WHEN** 用户查看请求头配置
- **THEN** 系统以表格形式显示所有请求头
- **AND** 表格包含"键名"、"值"、"操作"三列
- **AND** 每行显示一个请求头

#### Scenario: 行内编辑
- **WHEN** 用户点击表格行或编辑按钮
- **THEN** 该行进入编辑模式
- **AND** 键名和值变为可编辑状态
- **AND** 显示预设选项下拉菜单

#### Scenario: 空状态显示
- **WHEN** 没有配置任何请求头
- **THEN** 表格显示空状态提示
- **AND** 提示用户点击添加按钮

### Requirement: shadcn-vue Table 组件集成
系统应集成 shadcn-vue 的 Table 组件作为表格基础。

#### Scenario: Table 组件结构
- **GIVEN** 项目使用 shadcn-vue 组件库
- **WHEN** 实现表格功能
- **THEN** 使用 Table、TableHeader、TableBody、TableRow、TableHead、TableCell 等组件
- **AND** 保持与项目现有 UI 风格一致
