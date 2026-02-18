# 连接线与连接点交互优化规格

## Why
当前连接点只在鼠标悬浮时才显示，不便于用户发现和连接；连接线悬浮时指针显示拖拽十字而非抓手效果，不符合用户预期；连接线过细不够明显；连接线缺少明显的悬浮变色反馈。

## What Changes
- 连接点默认显示，悬浮时放大高亮，提升可发现性和可操作性
- 连接线悬浮时显示抓手光标(cursor: grab)，而非拖拽十字
- 连接线宽度从 2px 增加到 3px，提升可见性
- 连接线悬浮时变色效果增强，提供更明显的视觉反馈

## Impact
- Affected specs: FlowEditor 流程编辑器组件, BaseNodeModel 节点模型
- Affected files: 
  - src/components/FlowEditor.vue (连接线样式配置)
  - src/nodes/base/BaseNodeModel.ts (连接点样式配置)
  - src/styles/main.css (全局样式覆盖)

## ADDED Requirements

### Requirement: 连接点可见性优化
系统 SHALL 使连接点默认可见，便于用户发现和操作。

#### Scenario: 连接点默认显示
- **WHEN** 节点渲染完成
- **THEN** 连接点以小圆点形式显示在节点边缘

#### Scenario: 连接点悬浮效果
- **WHEN** 鼠标悬浮在连接点上
- **THEN** 连接点放大并高亮显示，提示可连接状态

### Requirement: 连接线光标优化
系统 SHALL 在连接线悬浮时显示抓手光标。

#### Scenario: 连接线悬浮光标
- **WHEN** 鼠标悬浮在连接线上
- **THEN** 光标显示为抓手样式(grab)，而非拖拽十字

### Requirement: 连接线宽度优化
系统 SHALL 使用更粗的连接线以提升可见性。

#### Scenario: 连接线宽度
- **WHEN** 连接线渲染
- **THEN** 连接线宽度为 3px，比之前的 2px 更明显

### Requirement: 连接线悬浮变色
系统 SHALL 在连接线悬浮时提供明显的颜色变化反馈。

#### Scenario: 连接线悬浮变色
- **WHEN** 鼠标悬浮在连接线上
- **THEN** 连接线颜色从灰色(#999999)变为蓝色(#1890ff)

## MODIFIED Requirements

### Requirement: 连接点样式
修改 `getAnchorStyle` 方法，使连接点默认可见：
- 默认状态：半径 4px，白色填充，蓝色边框
- 悬浮状态：半径 8px，蓝色半透明填充

### Requirement: 连接线样式
修改 LogicFlow 初始化配置中的 bezier 样式：
- strokeWidth: 从 2 增加到 3
- 添加悬浮时的抓手光标样式
