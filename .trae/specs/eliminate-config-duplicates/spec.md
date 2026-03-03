# 配置系统重构 Spec

## Why

当前配置系统虽然在之前的重构中建立了集中式配置，但仍然存在配置项重复定义的问题：
- `PROTECTED_NODE_TYPES` 在 `nodeTypes.ts` 和 `nodeConstants.ts` 中重复定义
- `HIDDEN_NODE_TYPES` 在 `nodeTypes.ts` 和 `nodeConstants.ts` 中重复定义
- `getCategoryById` 函数在 `nodeLibrary.ts` 和 `nodeCategories.ts` 中重复定义
- `NODE_TYPE_LABELS` 也在多个位置有类似定义

这些重复定义会导致维护困难、不一致性问题，并且违背了集中配置管理的原则。

## What Changes

- 消除 `PROTECTED_NODE_TYPES` 的重复定义，仅保留在 `nodeTypes.ts` 中
- 消除 `HIDDEN_NODE_TYPES` 的重复定义，仅保留在 `nodeTypes.ts` 中
- 消除 `getCategoryById` 函数的重复定义，仅保留在 `nodeCategories.ts` 中
- 统一 `NODE_TYPE_LABELS` 的定义，移除 `nodeConstants.ts` 中的重复定义
- 从 `nodeConstants.ts` 导出集中配置文件中已定义的配置项，实现统一引用
- 确保所有使用配置的地方都从正确的单一来源导入

## Impact

- Affected specs:
  - `centralized-config-management` (优化现有配置)
  - `node-library-config-centralization` (消除重复)

- Affected code:
  - `src/config/nodeTypes.ts` - 保留唯一权威定义
  - `src/config/nodeConstants.ts` - 移除重复，改为从其他配置模块导入
  - `src/config/nodeCategories.ts` - 保留唯一权威定义
  - `src/config/nodeLibrary.ts` - 移除重复的函数定义
  - 其他使用这些配置的文件

## ADDED Requirements

### Requirement: 单一配置源原则

每个配置值在整个配置系统中仅应定义一次。

#### Scenario: 查询受保护的节点类型

- **WHEN** 需要获取受保护的节点类型列表时
- **THEN** 应从 `nodeTypes.ts` 导入 `PROTECTED_NODE_TYPES`
- **AND** 不应存在其他重复定义

#### Scenario: 查询隐藏的节点类型

- **WHEN** 需要获取隐藏的节点类型列表时
- **THEN** 应从 `nodeTypes.ts` 导入 `HIDDEN_NODE_TYPES`
- **AND** 不应存在其他重复定义

## MODIFIED Requirements

### Requirement: nodeConstants.ts 重构

`nodeConstants.ts` 文件 SHALL 被重构为：
- 移除与 `nodeTypes.ts` 重复的定义（`PROTECTED_NODE_TYPES`、`HIDDEN_NODE_TYPES`、`NODE_LABEL_MAP`）
- 从其他配置模块导入需要的配置项
- 仅保留真正属于该文件的常量（如 `DEFAULT_NODE_PROPERTIES`、`DATA_TYPE_OPTIONS`、`getNodeIcon`）

### Requirement: nodeLibrary.ts 优化

`nodeLibrary.ts` SHALL 移除重复的 `getCategoryById` 函数，改为从 `nodeCategories.ts` 导入。

## REMOVED Requirements

### Requirement: 重复的函数定义

重复的 `getCategoryById` 函数 SHALL 被移除。

**Reason**: 同一函数在不同文件中定义会导致维护困难和不确定的调用来源。

**Migration**: 所有调用应统一使用 `nodeCategories.ts` 中导出的版本。

### Requirement: 重复的配置数组

重复的 `PROTECTED_NODE_TYPES` 和 `HIDDEN_NODE_TYPES` SHALL 被移除。

**Reason**: 同一配置值在多处定义会导致更新时遗漏，增加维护成本。

**Migration**: 统一使用 `nodeTypes.ts` 中导出的版本。
