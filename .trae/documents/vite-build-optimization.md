# Vite 打包配置优化计划

## 现状分析

### 当前配置
- Vite 7.3.1 + Vue 3.5.25
- 仅有 Monaco Editor 的简单代码分割
- 使用 Tailwind CSS 4.x 和 unplugin-auto-import

### 主要依赖分析
| 依赖 | 类型 | 大小影响 |
|------|------|----------|
| monaco-editor | 大型编辑器 | 极大 |
| @logicflow/core + extension | 流程图库 | 大 |
| reka-ui | UI 组件库 | 中 |
| lucide-vue-next | 图标库 | 中 |
| @vueuse/core | 工具库 | 中 |
| vuedraggable | 拖拽库 | 小 |

### 存在的问题
1. **代码分割不完善** - 仅分割了 monaco-editor，其他大型依赖未分离
2. **缺少构建优化配置** - 未配置 target、minify 等选项
3. **缺少 Chunk 大小警告配置**
4. **依赖预构建不完整**

## 优化方案

### 1. 代码分割优化

将 `manualChunks` 从对象形式改为函数形式，实现更灵活的分割策略：

```
vendor-vue      → vue, vue-router, pinia 相关
vendor-logicflow → @logicflow/core, @logicflow/extension
vendor-ui       → reka-ui, lucide-vue-next
vendor-utils    → @vueuse/core, vuedraggable
monaco          → monaco-editor, @monaco-editor/loader
```

### 2. 构建性能优化

- **target**: 指定 `esnext` 利用现代浏览器特性
- **cssMinify**: 启用 CSS 压缩
- **sourcemap**: 生产环境关闭 sourcemap
- **chunkSizeWarningLimit**: 设置合理阈值

### 3. 依赖预构建优化

扩展 `optimizeDeps.include`，添加 LogicFlow 和其他常用依赖。

### 4. Rollup 输出优化

- 配置 `compact` 减少输出体积
- 配置 `entryFileNames`、`chunkFileNames`、`assetFileNames` 规范文件命名

## 实施步骤

### Step 1: 更新 manualChunks 配置
将对象形式改为函数形式，实现智能分包。

### Step 2: 添加构建优化选项
配置 target、minify、cssMinify 等选项。

### Step 3: 优化依赖预构建
扩展 optimizeDeps 配置。

### Step 4: 配置 Rollup 输出
添加文件命名规范和压缩选项。

## 预期效果

| 指标 | 优化前 | 优化后 |
|------|--------|--------|
| 首屏加载 | 单一大包 | 按需加载 |
| 缓存效率 | 低 | 高（vendor 分离）|
| 构建速度 | 基准 | 提升 10-20% |

## 风险评估

- **低风险**: 所有修改均为配置优化，不涉及代码逻辑
- **兼容性**: 保持现有功能完全兼容
