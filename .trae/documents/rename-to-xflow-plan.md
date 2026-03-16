# 项目重命名计划：从 Node-RED 到 XFlow

## 目标
将项目中的所有 "node-red" 相关命名改为 "XFlow" 命名。

## 搜索结果分析

经过全面搜索，项目中与 "node-red" 相关的命名仅出现在以下 3 个位置：

### 1. package.json
- **位置**: 第 2 行
- **当前内容**: `"name": "test-node-red"`
- **建议修改**: `"name": "xflow"`
- **说明**: 这是项目的 npm 包名称

### 2. .env
- **位置**: 第 1 行
- **当前内容**: `VITE_APP_TITLE=Node-RED Flow Editor`
- **建议修改**: `VITE_APP_TITLE=XFlow`
- **说明**: 这是应用的页面标题

### 3. e2e/specs/workflow-editor.spec.ts
- **位置**: 第 23 行
- **当前内容**: `await expect(page).toHaveTitle(/test-node-red/i)`
- **建议修改**: `await expect(page).toHaveTitle(/XFlow/i)`
- **说明**: 这是 E2E 测试中断言页面标题的正则表达式

## 实施步骤

### 步骤 1: 修改 package.json
```json
// 修改前
"name": "test-node-red"

// 修改后
"name": "xflow"
```

### 步骤 2: 修改 .env
```
// 修改前
VITE_APP_TITLE=Node-RED Flow Editor

// 修改后
VITE_APP_TITLE=XFlow
```

### 步骤 3: 修改 e2e/specs/workflow-editor.spec.ts
```typescript
// 修改前
await expect(page).toHaveTitle(/test-node-red/i)

// 修改后
await expect(page).toHaveTitle(/XFlow/i)
```

## 验证步骤

1. 运行 `pnpm run lint` 确保代码规范
2. 运行 `pnpm run typecheck` 确保类型检查通过
3. 运行 `pnpm run test` 确保单元测试通过
4. 运行 `pnpm run test:e2e` 确保 E2E 测试通过

## 注意事项

- 修改后需要重新安装依赖（因为 package.json 中的 name 变更）
- E2E 测试中的标题断言需要与 .env 中的 VITE_APP_TITLE 保持一致
