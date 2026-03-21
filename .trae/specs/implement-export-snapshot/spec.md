# 导出工作流图片功能规范

## Why
工作流编辑器需要提供将画布内容导出为图片的功能，方便用户分享或保存工作流图。当前工具栏缺少此功能。

## What Changes
- 在 FlowToolbar.vue 添加导出图片按钮
- 在 useFlowActions composable 中实现 handleExportSnapshot 方法
- 在 useLogicFlow composable 中注册 Snapshot 插件
- 添加导出状态和操作反馈

## Impact
- 受影响的功能：FlowToolbar.vue、useFlowActions.ts、useLogicFlow.ts
- Snapshot 插件已包含在 @logicflow/extension 中，无需额外安装

## ADDED Requirements

### Requirement: 导出图片功能
系统 SHALL 提供导出工作流图片功能，通过 LogicFlow 的 Snapshot 插件实现。

#### Scenario: 点击导出图片按钮
- **WHEN** 用户点击工具栏中的导出图片按钮
- **THEN** 系统显示"正在导出"状态提示
- **AND** 执行 Snapshot 导出功能
- **AND** 导出完成后显示"导出成功"状态提示

#### Scenario: 导出过程中无内容
- **WHEN** 用户点击导出按钮且画布无节点
- **THEN** 显示警告提示"画布上没有内容"
- **AND** 不执行导出

#### Scenario: 导出过程中出错
- **WHEN** 导出执行过程中发生错误
- **THEN** 显示错误提示
- **AND** 导出状态恢复

### Requirement: 导出配置选项
系统 SHALL 支持可配置的导出参数。

#### Scenario: 默认导出配置
- **WHEN** 用户点击导出按钮
- **THEN** 使用默认配置：PNG格式、白色背景、padding 40px

## Technical Implementation

### Snapshot 插件注册
在 useLogicFlow.ts 的 initLogicFlow 函数中注册 Snapshot 插件：
```typescript
import { Snapshot } from '@logicflow/extension'

LogicFlow.use(Snapshot)
```

### 导出调用方式
```typescript
lf.getSnapshot('工作流图', {
  fileType: 'png',
  backgroundColor: '#ffffff',
  padding: 40
})
```

### UI 设计
- 按钮图标：使用 Download 或 ImageIcon 图标
- 按钮位置：放置在自动布局按钮旁边
- 状态提示：使用 setStatusText 显示操作状态
- 禁用状态：布局中或运行时禁用导出按钮