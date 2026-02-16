# 条件判断节点配置精简计划

## 背景
当前条件判断节点（condition-logic）的配置面板包含多个配置项，部分配置与核心功能无关或已被新的条件规则编辑器替代。需要精简配置，仅保留核心功能。

## 当前配置项分析

条件判断节点当前显示以下配置区域：

| 配置项 | 显示条件 | 是否保留 | 原因 |
|--------|----------|----------|------|
| 节点名称 | 始终显示 | ✅ 保留 | 核心配置，必须保留 |
| 输入字段选择器 | `hasInputAnchor` 为 true | ❌ 删除 | 条件节点通过条件规则直接引用上游属性，无需额外输入字段映射 |
| 输出配置 | `hasOutputAnchor` 为 true | ❌ 删除 | 条件节点输出固定为 boolean 类型，无需用户配置 |
| 条件规则编辑器 | `isConditionNode` 为 true | ✅ 保留 | 核心功能，配置条件判断规则 |
| 节点配置（condition/output） | `configSchema` 定义 | ❌ 删除 | 已被条件规则编辑器替代 |

## 变更内容

### 1. 修改 NodeConfig.vue 模板

**修改输入字段选择器显示条件：**
```vue
<!-- 当前 -->
<div v-if="hasInputAnchor" class="...">

<!-- 修改为 -->
<div v-if="hasInputAnchor && !isConditionNode" class="...">
```

**修改输出配置显示条件：**
```vue
<!-- 当前 -->
<div v-if="hasOutputAnchor" class="...">

<!-- 修改为 -->
<div v-if="hasOutputAnchor && !isConditionNode" class="...">
```

**修改节点配置显示条件：**
```vue
<!-- 当前 -->
<div class="bg-white p-4 rounded-lg...">

<!-- 修改为 -->
<div v-if="!isConditionNode" class="bg-white p-4 rounded-lg...">
```

### 2. 清理条件节点默认属性

修改 `src/nodes/logic/index.ts` 中 `ConditionLogicNodeModel` 的默认属性，移除冗余字段：
- 移除 `condition` 属性（已被 `conditionRules` 替代）
- 移除 `output` 属性（固定为 boolean）

## 精简后配置结构

精简后条件判断节点配置面板仅包含：

```
┌─────────────────────────────────────┐
│ 节点名称 *                          │
│ [输入框]                            │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ 条件规则                            │
│ [添加规则]                          │
│                                     │
│ 规则 1                        [删除] │
│ [源属性] [运算符] [目标值]          │
│ 预览: xxx == xxx                    │
└─────────────────────────────────────┘
```

## 影响范围

- **文件变更**：
  - `src/components/NodeConfig.vue` - 修改模板显示条件
  - `src/nodes/logic/index.ts` - 清理默认属性

- **向后兼容**：
  - 已有节点数据中的 `condition` 和 `output` 属性将被忽略
  - 不影响已有流程的加载和显示

## 实施步骤

1. 修改 `NodeConfig.vue` 中输入字段选择器的显示条件
2. 修改 `NodeConfig.vue` 中输出配置的显示条件
3. 修改 `NodeConfig.vue` 中节点配置区域的显示条件
4. 清理 `ConditionLogicNodeModel` 的默认属性
5. 运行类型检查验证修改
