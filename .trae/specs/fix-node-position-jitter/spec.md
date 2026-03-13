# 节点配置保存后位置抖动修复 Spec

## Why
当用户在任意节点上打开配置弹窗并点击保存按钮后，节点会发生上下方向的抖动，导致节点偏离其原始位置。这是由于节点高度重新计算和ResizeObserver触发的布局更新导致的视觉抖动，影响用户体验。

## What Changes
- 修复节点保存配置后高度重新计算导致的抖动问题
- 在属性更新时保持节点高度稳定
- 优化ResizeObserver的高度更新逻辑
- 在保存配置时持久化节点高度到properties中

## Impact
- Affected specs: 节点渲染、节点配置保存
- Affected code: 
  - `src/nodes/base/BaseNodeView.ts` - ResizeObserver高度计算逻辑
  - `src/nodes/base/BaseHtmlNodeModel.ts` - 高度持久化
  - `src/composables/useNodeConfig.ts` - 保存配置时的高度处理

## ADDED Requirements

### Requirement: 节点高度持久化
系统应当在节点高度确定后，将高度值持久化到节点的properties中，确保在属性更新触发的重新渲染时能够恢复正确的高度。

#### Scenario: 节点高度保存
- **WHEN** 节点内容渲染完成且高度稳定后
- **THEN** 系统将当前高度保存到 `properties.height` 中

#### Scenario: 节点高度恢复
- **WHEN** 节点因属性更新而重新渲染时
- **THEN** 系统从 `properties.height` 恢复保存的高度，避免重新计算

### Requirement: 首次渲染状态持久化
系统应当将首次渲染完成状态持久化，避免在属性更新后重新触发首次渲染逻辑。

#### Scenario: 首次渲染完成标记
- **WHEN** 节点首次渲染完成且高度稳定后
- **THEN** 系统将 `_hasCompletedFirstRender` 标记保存到节点模型中

#### Scenario: 属性更新后保持渲染状态
- **WHEN** 节点属性更新触发重新渲染时
- **THEN** 系统保持首次渲染完成状态，不重新触发高度计算

### Requirement: 属性更新时的过渡控制
系统应当在属性更新期间禁用或控制CSS过渡效果，避免视觉抖动。

#### Scenario: 保存配置时禁用过渡
- **WHEN** 用户保存节点配置时
- **THEN** 系统临时禁用节点卡片的过渡动画，直到高度稳定

#### Scenario: 过渡恢复
- **WHEN** 节点高度稳定后
- **THEN** 系统恢复正常的过渡动画效果

## MODIFIED Requirements

### Requirement: ResizeObserver高度更新逻辑
原有的ResizeObserver在每次检测到尺寸变化时都会更新高度，现在需要增加更多条件判断，避免不必要的更新。

#### Scenario: 已保存高度的节点
- **WHEN** 节点已有保存的高度且高度差异小于阈值
- **THEN** 系统跳过高度更新，保持当前高度

#### Scenario: 属性更新触发的重新渲染
- **WHEN** ResizeObserver检测到尺寸变化是由于属性更新导致
- **THEN** 系统使用保存的高度而非重新计算

### Requirement: 节点模型高度管理
原有的节点模型仅在初始化时读取保存的高度，现在需要在高度变化时同步更新properties。

#### Scenario: 高度变化同步
- **WHEN** 节点高度发生变化时
- **THEN** 系统同步更新 `_savedHeight` 和 `properties.height`
