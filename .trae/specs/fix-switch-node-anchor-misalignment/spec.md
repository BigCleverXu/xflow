# 修复开关节点条件增加时锚点和连接线错位问题 Spec

## Why
当前开关节点（Switch Logic Node）在添加或删除条件规则时，锚点位置和连接线会出现错位问题。具体表现为：
1. 添加新条件规则后，节点高度虽然通过 ResizeObserver 动态增加，但锚点位置没有同步更新
2. 连接线仍然连接到旧的锚点位置，导致视觉上出现错位
3. 这是因为锚点在节点初始化时计算一次，之后不会随高度变化自动更新

## What Changes
- 在 `SwitchLogicNodeModel` 中重写 `setAttributes` 方法，监听 `switchRules` 属性变化，当规则数量变化时重新计算锚点
- 覆盖 LogicFlow 的 `anchors` getter，确保返回最新的锚点位置
- 确保节点高度变化后，锚点位置能够正确更新

## Impact
- Affected specs: 开关节点、条件判断节点
- Affected code:
  - `src/nodes/logic/index.ts` - SwitchLogicNodeModel 类

## ADDED Requirements

### Requirement: 开关节点锚点动态更新
系统 SHALL 在条件规则数量变化时自动更新锚点位置。

#### Scenario: 添加条件规则后锚点位置更新
- **WHEN** 用户向开关节点添加新的条件规则
- **THEN** 节点高度自动增加
- **AND** 所有输出锚点位置自动重新计算并更新
- **AND** 已连接的边自动调整到新的锚点位置

#### Scenario: 删除条件规则后锚点位置更新
- **WHEN** 用户删除开关节点的条件规则
- **THEN** 节点高度自动减少
- **AND** 所有输出锚点位置自动重新计算并更新

#### Scenario: 初始状态锚点位置正确
- **WHEN** 开关创建，节点首次初始有条件规则
- **THEN** 锚点位置根据规则数量正确计算
- **AND** 节点高度与锚点位置匹配

## MODIFIED Requirements

### Requirement: SwitchLogicNodeModel.setAttributes 方法扩展
`setAttributes` 方法需要修改为：

```typescript
setAttributes() {
  super.setAttributes()
  // 当 switchRules 数量变化时，触发锚点重新计算
  this.updateAnchorPosition()
}

// 覆盖 anchors getter，确保返回最新计算的锚点
get anchors(): AnchorConfig[] {
  return this.getDefaultAnchor()
}
```

### Requirement: 锚点位置更新机制
需要在节点属性变化时能够重新计算锚点位置，方案：
1. 重写 `setProperty` 方法，监听 `switchRules` 变化
2. 在变化时调用 `this.updateAnchorPosition()` 触发视图更新
3. LogicFlow 会自动重新渲染锚点
