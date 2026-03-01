# 节点高度动态适配 Spec

## Why
当前项目中所有节点使用固定高度（默认114px），当节点内容动态变化时（如条件规则增多、输出变量列表变长等），会导致内容被截断或布局不合理，影响用户体验。需要实现节点高度根据内容自动适配的功能。

## What Changes
- 在 `BaseNodeView` 中实现基于 `ResizeObserver` 的高度动态适配机制
- 添加最小/最大高度限制，防止节点过高或过矮
- 在节点销毁时正确清理 `ResizeObserver`，避免内存泄漏
- 确保高度变化时锚点位置正确更新

## Impact
- Affected specs: 节点显示相关功能
- Affected code: 
  - `src/nodes/base/BaseNodeView.ts` - 核心实现
  - 所有继承 `BaseNodeView` 的节点视图类将自动获得动态高度适配能力

## ADDED Requirements

### Requirement: 节点高度动态适配
系统应当提供节点高度根据内容自动调整的功能，确保节点内容完整显示。

#### Scenario: 内容增加时高度自动增加
- **WHEN** 节点内容增加（如添加更多条件规则）
- **THEN** 节点高度自动增加以完整显示内容

#### Scenario: 内容减少时高度自动减少
- **WHEN** 节点内容减少
- **THEN** 节点高度自动减少以保持紧凑布局

#### Scenario: 高度有最小限制
- **WHEN** 节点内容很少或为空
- **THEN** 节点高度不小于最小高度（60px）

#### Scenario: 高度有最大限制
- **WHEN** 节点内容非常多
- **THEN** 节点高度不超过最大高度（500px），超出部分可滚动

#### Scenario: 锚点位置正确更新
- **WHEN** 节点高度变化
- **THEN** 连线锚点位置随高度变化正确调整

#### Scenario: 组件销毁时清理资源
- **WHEN** 节点被删除或卸载
- **THEN** ResizeObserver 被正确断开连接，避免内存泄漏

## MODIFIED Requirements

### Requirement: BaseNodeView 类扩展
BaseNodeView 类需要新增以下成员：

```typescript
private resizeObserver: ResizeObserver | null = null

protected onDestroy(): void
```

`setHtml` 方法需要修改为：
1. 创建容器元素
2. 使用 ResizeObserver 监听容器尺寸变化
3. 在尺寸变化时更新 model.height
4. 应用最小/最大高度限制
