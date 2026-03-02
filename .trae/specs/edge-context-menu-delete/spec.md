# 连接线右键删除功能规范

## Why
当前应用程序支持节点右键菜单删除功能，但连接线（edge）仅支持通过点击选中后按 Delete 键删除。为提升用户体验，需要为连接线添加右键上下文菜单删除功能，使操作更加直观便捷。

## What Changes
- 为 LogicFlow 连接线添加右键点击事件监听
- 实现右键点击时显示包含"删除"选项的上下文菜单
- 点击"删除"后移除连接线并更新数据模型
- 添加删除时的视觉反馈（高亮闪烁效果）
- 集成现有的撤销/重做系统
- 确保浏览器兼容性

## Impact
- Affected specs: 撤销/重做功能
- Affected code: src/composables/useLogicFlow.ts

## ADDED Requirements
### Requirement: 连接线右键菜单删除功能
系统 SHALL 提供通过右键菜单删除连接线的能力。

#### Scenario: 右键点击连接线显示菜单
- **WHEN** 用户在连接线上右键点击（contextmenu 事件）
- **THEN** 在鼠标位置显示上下文菜单，包含"删除"选项

#### Scenario: 点击删除选项移除连接线
- **WHEN** 用户点击菜单中的"删除"选项
- **THEN** 
  1. 从画布中移除该连接线
  2. 触发 edge:delete 事件更新数据模型
  3. 显示视觉反馈（连接线闪烁高亮后消失）
  4. 记录到撤销/重做历史

#### Scenario: 点击菜单外部关闭菜单
- **WHEN** 用户点击画布空白区域
- **THEN** 关闭已显示的上下文菜单

### Requirement: 删除操作视觉反馈
系统 SHALL 在删除连接线时提供视觉反馈。

#### Scenario: 删除前闪烁效果
- **WHEN** 删除操作执行时
- **THEN** 连接线显示红色闪烁效果，持续约 300ms 后消失

### Requirement: 撤销/重做支持
系统 SHALL 支持删除操作的撤销和重做。

#### Scenario: 撤销删除的连接线
- **WHEN** 用户触发撤销操作
- **THEN** 恢复最近删除的连接线

## MODIFIED Requirements
### Requirement: 连接线事件监听
[现有规范] 扩展 edge:click 事件处理，增加 edge:contextmenu 事件监听

## REMOVED Requirements
无

## 浏览器兼容性要求
- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+
