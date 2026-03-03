# 使用集中配置调整计划

## 分析结果

### nodeTypes.ts 中的定义
- `NODE_TYPE_LABELS` - 节点类型标签映射 (第9行)
- `NODE_TYPE_CATEGORIES` - 节点类型到分类的映射 (第26行)
- `getNodeCategory()` - 获取节点类型的分类 (第50行)
- `getNodeTypeLabel()` - 获取节点类型标签 (第78行)

### nodeLibrary.ts 中的情况
- `NODE_LIBRARY_ITEMS` 中硬编码了 `category` 字段
- 应该使用 `NODE_TYPE_CATEGORIES` 替代硬编码的 category

### nodeConstants.ts 中的情况
- 已经从 `nodeTypes.ts` 重新导出 `NODE_TYPE_LABELS`
- `getNodeLabel()` 使用 `NODE_TYPE_LABELS` 获取标签

### 其他文件中的情况
- `nodes/base/index.ts`, `nodes/logic/index.ts`, `nodes/output/index.ts` - 注册节点时使用硬编码 category
- `composables/useNodeLibrary.ts` - 使用硬编码颜色

## 实施步骤

### 步骤 1: 更新 nodeLibrary.ts 使用 NODE_TYPE_CATEGORIES
- 从 `./nodeTypes` 导入 `NODE_TYPE_CATEGORIES`
- 移除 `NODE_LIBRARY_ITEMS` 中的硬编码 `category` 字段
- 添加辅助函数从 `NODE_TYPE_CATEGORIES` 获取 category

### 步骤 2: 更新 nodes/base/index.ts
- 从 `@/config/nodeTypes` 导入 `NODE_TYPE_CATEGORIES`
- 使用 `NODE_TYPE_CATEGORIES['start-node']` 和 `NODE_TYPE_CATEGORIES['end-node']`

### 步骤 3: 更新 nodes/logic/index.ts
- 从 `@/config/nodeTypes` 导入 `NODE_TYPE_CATEGORIES`
- 使用 `NODE_TYPE_CATEGORIES` 替代硬编码的 category 字符串

### 步骤 4: 更新 nodes/output/index.ts
- 从 `@/config/nodeTypes` 导入 `NODE_TYPE_CATEGORIES`
- 使用 `NODE_TYPE_CATEGORIES['http-request']`

### 步骤 5: 更新 composables/useNodeLibrary.ts
- 使用 `COLORS.gray` 替代硬编码的 `#8c8c8c`

### 步骤 6: 验证
- 运行 `pnpm run lint` 检查类型错误
- 运行 `pnpm run dev` 验证应用正常启动
