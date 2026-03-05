# HTTP请求节点交互优化 Spec

## Why
当前鉴权参数的添加按钮仅有一个，默认添加到Header位置，用户无法直观选择参数位置；同时鉴权参数的预设模板选择器与请求头的快速预设功能交互方式不一致，影响用户体验的统一性。

## What Changes
- 将鉴权参数的单一"添加参数"按钮改为两个独立按钮："添加到Header"和"添加到Query"
- 统一鉴权参数预设模板与请求头快速预设的交互方式，采用Button + 下拉菜单模式

## Impact
- Affected specs: HTTP请求节点配置交互
- Affected code:
  - `src/components/AuthParamsEditor.vue` - 鉴权参数编辑器

## ADDED Requirements

### Requirement: 鉴权参数位置选择按钮
系统 SHALL 提供两个独立的添加按钮，分别用于添加不同位置的鉴权参数。

#### Scenario: 添加Header位置参数
- **WHEN** 用户点击"添加到Header"按钮
- **THEN** 系统创建一个新的鉴权参数，位置设置为header
- **AND** 参数显示在Header位置分组中

#### Scenario: 添加Query位置参数
- **WHEN** 用户点击"添加到Query"按钮
- **THEN** 系统创建一个新的鉴权参数，位置设置为query
- **AND** 参数显示在Query位置分组中

### Requirement: 预设模板交互统一
系统 SHALL 统一鉴权参数预设模板与请求头快速预设的交互方式。

#### Scenario: 预设模板选择交互
- **WHEN** 用户点击"添加预设模板"按钮
- **THEN** 系统显示下拉菜单，列出可用的预设模板选项
- **AND** 每个选项显示模板名称和简短描述
- **AND** 选择后自动添加对应参数并关闭菜单

#### Scenario: 交互一致性
- **WHEN** 用户使用鉴权参数预设模板功能
- **THEN** 触发方式、选择界面、确认机制与请求头快速预设功能完全一致
- **AND** 视觉样式保持统一

## MODIFIED Requirements

### Requirement: 鉴权参数添加按钮布局
系统 SHALL 使用两个独立按钮替代原有的单一添加按钮。

**原有实现**：一个"添加参数"按钮，默认添加到header位置
**修改后**：
- "添加到Header"按钮：点击后添加header位置的参数
- "添加到Query"按钮：点击后添加query位置的参数
- 按钮样式与现有按钮保持一致

## REMOVED Requirements
无移除的需求。
