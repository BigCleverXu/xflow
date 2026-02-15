# 输入变量样式优化 Spec

## Why
当前输入变量组件的样式存在以下问题：
1. 必填标识不够直观 - 仅用红色星号显示，用户难以快速识别必填状态
2. 区域拥挤 - 变量项之间间距不足，元素排列过于紧凑
3. 整体视觉效果欠佳 - 缺乏层次感和视觉引导

## What Changes
- 优化变量项布局，增加元素间距和内边距
- 改进必填标识的视觉呈现，使用更明显的标签样式
- 增强变量项的视觉层次感
- 优化子属性的缩进和分隔效果
- 改进空状态和交互反馈的视觉效果

## Impact
- Affected specs: 输入变量组件 UI
- Affected code:
  - `src/components/InputVariableItem.vue` - 变量项组件样式
  - `src/components/InputVariablesEditor.vue` - 变量编辑器容器样式

## ADDED Requirements

### Requirement: 必填标识优化
系统 SHALL 使用更直观的视觉方式展示变量的必填状态。

#### Scenario: 必填变量显示
- **WHEN** 变量被标记为必填
- **THEN** 系统显示明显的"必填"标签或徽章，而非仅显示星号

#### Scenario: 非必填变量显示
- **WHEN** 变量未被标记为必填
- **THEN** 系统可显示"可选"标签或保持简洁

### Requirement: 布局间距优化
系统 SHALL 提供更舒适的变量项布局。

#### Scenario: 变量项间距
- **WHEN** 显示多个变量项
- **THEN** 变量项之间有足够的间距，视觉上不拥挤

#### Scenario: 元素内间距
- **WHEN** 显示单个变量项
- **THEN** 内部元素之间有适当的间距

### Requirement: 视觉层次优化
系统 SHALL 通过视觉设计增强变量项的层次感。

#### Scenario: 变量项卡片化
- **WHEN** 显示变量项
- **THEN** 每个变量项呈现为独立的卡片或区块，有清晰的边界

#### Scenario: 子属性层级展示
- **WHEN** 显示 Object 类型的子属性
- **THEN** 使用背景色、边框或其他视觉元素区分层级

## MODIFIED Requirements

### Requirement: 变量项组件样式
InputVariableItem 组件 SHALL 采用更美观的布局设计。

**原有布局：**
- 单行紧凑排列所有元素
- 必填仅用红色星号标识
- 无明显视觉分隔

**新布局：**
- 两行布局：第一行显示名称和操作按钮，第二行显示类型和必填状态
- 或卡片式布局：每个变量项作为独立卡片
- 必填使用标签徽章样式
- 适当的内边距和圆角
