# 硬编码值和魔法数字检测报告

## 一、概述

本报告记录了对项目源代码中硬编码值和魔法数字的全面扫描结果。

## 二、URL 硬编码检测

### 2.1 发现的硬编码 URL

| 序号 | 文件路径 | 行号 | URL | 用途 | 建议 |
|------|----------|------|-----|------|------|
| 1 | `src/nodes/output/index.ts` | 14 | `https://jsonplaceholder.typicode.com/todos/1` | HTTP请求节点默认URL | 低优先级 - 测试用占位符 |
| 2 | `src/nodes/executors/nodes/httpRequestNode.ts` | 11 | `http://localhost:1880/api` | 本地开发默认API端点 | 可迁移至环境配置 |

### 2.2 评估结果

- ✅ SVG 命名空间 URL (`http://www.w3.org/2000/svg`) 属于标准规范，必须保留
- 低优先级迁移项：测试用占位符 URL

---

## 三、魔法数字检测

### 3.1 已配置到文件的常量（良好实践）

| 配置文件 | 常量名称 | 值 | 用途 |
|----------|----------|-----|------|
| `config/http.ts` | DEFAULT_HTTP_TIMEOUT | 30000 | HTTP默认超时 |
| `config/ui.ts` | NODE_SIZE.* | 100-500 | 节点尺寸 |
| `config/ui.ts` | ANIMATION.* | 150-1500 | 动画时长 |
| `config/ui.ts` | RUNNING_INDICATOR.* | 8/#52c41a | 运行指示器 |
| `config/logConfig.ts` | DEFAULT_LOG_CONFIG.* | 多种 | 日志配置 |

### 3.2 建议迁移的魔法数字

| 序号 | 文件路径 | 行号 | 当前值 | 上下文 | 建议配置 |
|------|----------|------|--------|--------|----------|
| 1 | `nodes/executors/nodes/delayNode.ts` | 7,15,19 | 1000,60000 | 时间转换乘数 | 提取为 TIME_CONSTANTS |
| 2 | `composables/useFlowExecutor.ts` | 145,148,150 | 50,20 | 节点延迟阈值 | 提取为 FLOW_CONFIG |
| 3 | `components/LogPanel.vue` | 227-236 | 时间窗口计算 | 时间窗口常量 | 提取为 TIME_WINDOWS |

### 3.3 统计

- 已配置: ~15 个常量
- 建议迁移: ~10 个位置

---

## 四、颜色硬编码检测

### 4.1 已集中在 `colors.ts` 的颜色

```typescript
// DATA_TYPE_COLORS - 数据类型颜色
DATA_TYPE_COLORS: {
  string: '#52c41a',
  number: '#1890ff',
  boolean: '#fa8c16',
  object: '#722ed1',
  array: '#eb2f96',
  any: '#8c8c8c'
}

// HTTP_METHOD_COLORS - HTTP方法颜色
HTTP_METHOD_COLORS: {
  GET: '#52c41a',
  POST: '#1890ff',
  PUT: '#fa8c16',
  DELETE: '#ff4d4f',
  PATCH: '#722ed1'
}
```

### 4.2 建议添加到 `colors.ts` 的颜色

| 颜色值 | 用途 | 建议名称 |
|--------|------|----------|
| `#fafafa`, `#f0f0f0`, `#f5f5f5` | 浅色背景 | lightBackground |
| `#262626` | 深色文字 | textDark |
| `#e2e8f0`, `#e8e8e8` | 边框色 | border |
| `#64748b`, `#334155` | 辅助文字 | textMuted |
| `#ef4444` | 错误/删除 | danger |

### 4.3 各文件中的硬编码颜色

| 文件 | 颜色数量 | 严重程度 |
|------|----------|----------|
| `BaseNodeView.ts` | ~20 | 高 |
| `types/node/style.ts` | ~25 | 中 |
| `logic/views.ts` | ~15 | 中 |
| `output/views.ts` | ~10 | 中 |
| `nodes/logic/index.ts` | ~20 | 中 |
| `styles/main.css` | ~5 | 低 |

---

## 五、重复字符串常量检测

### 5.1 高频重复字符串（应提取为常量）

| 字符串 | 出现次数 | 建议常量位置 |
|--------|----------|--------------|
| `'GET'` | 7次 | `http.ts` - 已提取 |
| `'error'` | 27次 | 新建 `executionStatus.ts` |
| `'completed'` | 19次 | 新建 `executionStatus.ts` |
| `'output'` | 32次 | `nodeTypes.ts` |
| `'input'` | 17次 | `nodeTypes.ts` |
| `'logic'` | 19次 | `nodeTypes.ts` |
| `'custom'` | 16次 | `nodeTypes.ts` |
| `'update'` | 34次 | Vue 组件事件 - 保留 |
| `'json'` | 22次 | Monaco 配置 - 可提取 |
| `'string'` | 58次 | 主要用于 typeof - 保留 |
| `'milliseconds'` | 7次 | `colors.ts` - 已提取 DELAY_UNIT_LABELS |
| `'boolean'` | 14次 | `nodeConstants.ts` - DATA_TYPE_OPTIONS |
| `'number'` | 22次 | `nodeConstants.ts` - DATA_TYPE_OPTIONS |

### 5.2 建议优化

1. **执行状态常量** - 新建 `src/constants/executionStatus.ts`:
   ```typescript
   export const ExecutionStatus = {
     ERROR: 'error',
     COMPLETED: 'completed',
     STARTED: 'started',
     RUNNING: 'running'
   } as const
   ```

2. **日志级别常量** - 新建 `src/constants/logLevels.ts`:
   ```typescript
   export const LogLevel = {
     INFO: 'info',
     WARNING: 'warning',
     DEBUG: 'debug',
     ERROR: 'error'
   } as const
   ```

---

## 六、优先级建议

### 高优先级（建议立即处理）

| 类别 | 原因 | 影响范围 |
|------|------|----------|
| BaseNodeView.ts 颜色 | 分散在 ~20 处，维护困难 | 节点视图样式 |
| executionStatus 常量 | 出现 ~50 次 | 执行状态管理 |

### 中优先级（计划内处理）

| 类别 | 原因 | 影响范围 |
|------|------|----------|
| 节点分类常量 | 出现 ~100 次 | 节点类型判断 |
| style.ts 颜色 | 节点样式配置 | ~25 处硬编码 |

### 低优先级（可选处理）

| 类别 | 原因 | 影响范围 |
|------|------|----------|
| Monaco Editor 常量 | 编辑器配置 | ~30 处 |
| LogPanel 时间窗口 | 日志显示 | ~5 处 |

---

## 七、总结

### 已完成的工作

1. ✅ 扫描并记录了所有硬编码 URL（2个）
2. ✅ 扫描并记录了所有魔法数字（~25个位置）
3. ✅ 扫描并记录了所有硬编码颜色（~80处）
4. ✅ 扫描并记录了重复字符串常量（~10类高频字符串）

### 现有配置基础

项目已经建立了良好的配置体系：
- `src/config/colors.ts` - 颜色配置
- `src/config/nodeTypes.ts` - 节点类型配置
- `src/config/http.ts` - HTTP配置
- `src/config/ui.ts` - UI常量
- `src/config/logConfig.ts` - 日志配置
- `src/config/nodeLibrary.ts` - 节点库配置

### 后续优化建议

1. **扩展 colors.ts** - 添加更多 UI 颜色
2. **新建常量文件** - 提取执行状态、日志级别常量
3. **统一节点样式** - 将 style.ts 中的颜色迁移到 colors.ts
4. **环境配置** - 添加开发/生产环境 URL 配置
