# 颜色配置统一计划

## 分析结果

### 已在 colors.ts 中定义的配置
- `DATA_TYPE_COLORS` - 数据类型颜色
- `HTTP_METHOD_COLORS` - HTTP 方法颜色
- `DELAY_UNIT_LABELS` - 延迟单位标签
- `COLORS` - 通用颜色调色板
- `NODE_COLORS` - 节点样式颜色
- `UI_COLORS` - UI 组件颜色
- `SHADOWS` - 阴影配置

### 需要统一引用的位置

| 文件 | 位置 | 需要使用的集中配置 |
|------|------|-------------------|
| `nodeCategories.ts` | 第17,23,35,41行 | `COLORS.success/danger/warning/purple` |
| `ui.ts` | 第32行 | `COLORS.success` |
| `nodes/logic/index.ts` | 第68,71,80,83,91,94,262,265,273,276行 | `NODE_COLORS` |
| `types/node/style.ts` | 第17,18,25,26,33,34,41,42行 | `NODE_COLORS` |
| `composables/useLogicFlow.ts` | 第77,78行 | `COLORS.primary` |
| `utils/nodeUtils.ts` | 第27,28行 | `NODE_COLORS` |
| `composables/useFlowAnimation.ts` | 第14行 | `COLORS.primary` |
| `components/ui/monaco-editor/themes.ts` | 第113,121行 | `COLORS.primary` |

## 实施步骤

### 步骤 1: 更新 nodeCategories.ts
- 从 `@/config/colors` 导入 `COLORS`
- 将硬编码颜色替换为 `COLORS.success/danger/warning/purple`

### 步骤 2: 更新 ui.ts
- 从 `@/config/colors` 导入 `COLORS`
- 将 `#52c41a` 替换为 `COLORS.success`

### 步骤 3: 更新 nodes/logic/index.ts
- 从 `@/config/colors` 导入 `NODE_COLORS`
- 将硬编码颜色替换为对应的 `NODE_COLORS` 常量

### 步骤 4: 更新 types/node/style.ts
- 从 `@/config/colors` 导入 `NODE_COLORS`
- 将硬编码颜色替换为对应的 `NODE_COLORS` 常量

### 步骤 5: 更新 composables/useLogicFlow.ts
- 从 `@/config/colors` 导入 `COLORS`
- 将 `#1890ff` 替换为 `COLORS.primary`

### 步骤 6: 更新 utils/nodeUtils.ts
- 从 `@/config/colors` 导入 `NODE_COLORS`
- 创建节点类型到颜色的映射函数

### 步骤 7: 更新 composables/useFlowAnimation.ts
- 从 `@/config/colors` 导入 `COLORS`
- 将 `#1890ff` 替换为 `COLORS.primary`

### 步骤 8: 更新 components/ui/monaco-editor/themes.ts
- 从 `@/config/colors` 导入 `COLORS`
- 将编辑器主题中的 `#1890ff` 替换为 `COLORS.primary`

### 步骤 9: 验证
- 运行 `pnpm run lint` 检查类型错误
- 运行 `pnpm run dev` 验证应用正常启动
