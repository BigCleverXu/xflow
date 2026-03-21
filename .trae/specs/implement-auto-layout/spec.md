# 自动布局功能规范

## Why
当前工作流编辑器缺乏自动布局功能，当工作流图节点较多时，手动调整节点位置和连线既耗时又容易混乱。需要集成 LogicFlow 的 Dagre 自动布局插件，提供一键优化工作流图布局的能力。

## What Changes
- 在 FlowToolbar.vue 添自动布局按钮
- 在 useFlowActions composable 中实现 handleAutoLayout 方法
- 在 useLogicFlow composable 中注册 Dagre 插件
- 添加加载状态和操作反馈
- 保持与现有工具栏功能的兼容性

## Impact
- 受影响的功能：FlowToolbar.vue、useFlowActions.ts、useLogicFlow.ts
- 需要安装 @logicflow/layout 依赖

## ADDED Requirements

### Requirement: 自动布局功能
系统 SHALL 提供一键自动布局功能，通过 Dagre 算法自动计算节点位置和层级顺序。

#### Scenario: 点击自动布局按钮
- **WHEN** 用户点击工具栏中的自动布局按钮
- **THEN** 系统显示"正在布局"状态提示
- **AND** 执行 Dagre 自动布局算法
- **AND** 布局完成后自动适应视图
- **AND** 显示"布局完成"状态提示

#### Scenario: 布局过程中无节点
- **WHEN** 用户点击自动布局按钮且画布无节点
- **THEN** 显示警告提示"请先添加节点"
- **AND** 不执行布局算法

#### Scenario: 布局过程中出错
- **WHEN** 布局执行过程中发生错误
- **THEN** 显示错误提示
- **AND** 布局状态恢复

### Requirement: 布局配置选项
系统 SHALL 支持可配置的布局参数。

#### Scenario: 默认布局配置
- **WHEN** 用户点击自动布局按钮
- **THEN** 使用默认配置：左到右(LR)布局方向、居中对齐、节点间距100px、层级间距150px

## MODIFIED Requirements
### Requirement: FlowToolbar.vue
添加自动布局按钮组件，与现有工具栏按钮保持一致的样式和交互风格。

## REMOVED Requirements
无

## Technical Implementation

### 依赖安装
```bash
pnpm add @logicflow/layout
```

### Dagre 插件注册
在 useLogicFlow.ts 的 initLogicFlow 函数中注册 Dagre 插件：
```typescript
import { Dagre } from '@logicflow/layout'

LogicFlow.use(Dagre)
```

### 布局调用方式
```typescript
lf.extension.dagre.layout({
  rankdir: 'LR',    // 布局方向：LR/TB/BT/RL
  align: 'UL',      // 节点对齐方式
  nodesep: 100,     // 节点间距(像素)
  ranksep: 150,     // 层级间距(像素)
  marginx: 120,     // 水平边距
  marginy: 120,     // 垂直边距
  isDefaultAnchor: true
})
```

### UI 设计
- 按钮图标：使用 Grid3x3 或 LayoutGrid 图标
- 按钮位置：放置在小地图按钮旁边
- 状态提示：使用 setStatusText 显示操作状态
- 加载反馈：按钮点击后显示布局中状态