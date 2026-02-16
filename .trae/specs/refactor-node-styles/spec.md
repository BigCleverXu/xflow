# 节点样式统一重构规范

## Why
当前节点库存在多种形状设计（矩形和菱形），样式代码分散且重复，`BaseDiamondNodeModel` 类冗余，不符合现代前端开发的简洁性和可维护性标准。需要统一所有节点为标准矩形样式，并建立现代化的样式管理体系。

## What Changes
- **BREAKING**: 移除 `BaseDiamondNodeModel` 类，所有菱形节点改为矩形节点
- **BREAKING**: `condition-logic` 节点从 `DiamondNode` 改为 `RectNode`
- 创建统一的节点样式配置系统 `NodeStyleConfig`
- 重构所有节点的 `getCustomNodeStyle()` 方法，使用统一配置
- 清理冗余的样式定义代码
- 移除未使用的导入和类型定义

## Impact
- Affected specs: 节点视觉呈现、节点模型架构
- Affected code: 
  - `src/nodes/base/BaseNodeModel.ts` - 移除 `BaseDiamondNodeModel`
  - `src/nodes/logic/index.ts` - 重构 `condition-logic` 节点
  - `src/nodes/input/index.ts` - 样式统一
  - `src/nodes/output/index.ts` - 样式统一
  - `src/nodes/process/index.ts` - 样式统一
  - `src/nodes/storage/index.ts` - 样式统一

## ADDED Requirements

### Requirement: 统一节点形状
系统 SHALL 确保所有节点使用标准矩形样式（RectNode），禁止使用其他形状设计。

#### Scenario: 菱形节点转换
- **WHEN** 重构 `condition-logic` 节点
- **THEN** 该节点应使用 `RectNode` 视图和 `BaseNodeModel` 模型

#### Scenario: 移除菱形模型类
- **WHEN** 清理代码
- **THEN** `BaseDiamondNodeModel` 类应被完全移除

### Requirement: 统一样式配置系统
系统 SHALL 提供集中的节点样式配置，通过分类颜色区分节点类型。

#### Scenario: 样式配置获取
- **WHEN** 节点需要获取样式
- **THEN** 应从 `NodeStyleConfig` 获取对应分类的样式配置

#### Scenario: 分类颜色一致性
- **WHEN** 同一分类的节点渲染
- **THEN** 所有节点应使用相同的填充色和边框色

### Requirement: 代码简洁性
系统 SHALL 确保样式代码无冗余、无重复定义。

#### Scenario: 样式方法简化
- **WHEN** 节点定义 `getCustomNodeStyle()` 方法
- **THEN** 应仅返回分类特定的样式覆盖，基础样式由基类处理

## MODIFIED Requirements

### Requirement: BaseNodeModel 样式处理
`BaseNodeModel` 类 SHALL 提供默认的节点样式，子类仅需覆盖分类特定样式。

**修改前**: 每个节点都定义完整的 `fill`、`stroke`、`strokeWidth`、`fontSize`
**修改后**: 子类仅返回 `{ category: 'xxx' }` 或特定覆盖，基类处理默认值

### Requirement: 节点注册机制
节点注册 SHALL 使用统一的视图和模型配置。

**修改前**: 
```typescript
nodeRegistry.registerNode({
  type: 'condition-logic',
  view: DiamondNode,
  model: class extends BaseDiamondNodeModel { ... }
})
```

**修改后**:
```typescript
nodeRegistry.registerNode({
  type: 'condition-logic',
  view: RectNode,
  model: class extends BaseNodeModel { ... }
})
```

## REMOVED Requirements

### Requirement: BaseDiamondNodeModel 类
**Reason**: 所有节点统一使用矩形样式，菱形模型类不再需要
**Migration**: 将使用 `BaseDiamondNodeModel` 的节点改为使用 `BaseNodeModel`
