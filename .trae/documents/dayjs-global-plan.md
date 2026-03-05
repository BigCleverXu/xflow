# Dayjs 全局时间工具实施计划

## 目标
将项目中的时间处理全面迁移到 dayjs，实现全局统一的时间处理工具。

## 实施步骤

### 1. 安装 dayjs 依赖
- 在 `package.json` 中添加 `dayjs` 依赖

### 2. 创建 dayjs 全局工具
- 创建 `src/utils/dateUtils.ts` 作为 dayjs 封装工具
- 导出常用函数：`now()`、`format()`、`add()`、`subtract()`、`diff()`、`startOf()`、`endOf()`、`isBefore()`、`isAfter()`、`isSame()`、`parse()`、`unix()`、`toDate()` 等
- 保持与原生 Date API 兼容的接口

### 3. 配置自动导入（可选）
- 在 auto-imports 配置中添加 dayjs 工具函数
- 或创建 composable 如 `useDayjs()` 方便组件使用

### 4. 替换现有代码中的时间处理

#### 4.1 核心 store 和工具类
- [ ] `src/stores/log.ts` - 替换 `new Date()`, `Date.now()`, `formatTimestamp`
- [ ] `src/stores/logStorage.ts` - 替换时间比较和序列化
- [ ] `src/stores/execution.ts` - 替换时间戳处理

#### 4.2 执行器节点
- [ ] `src/nodes/executors/nodes/httpNode.ts`
- [ ] `src/nodes/executors/nodes/conditionNode.ts`
- [ ] `src/nodes/executors/nodes/switchNode.ts`
- [ ] `src/nodes/executors/nodes/delayNode.ts`
- [ ] `src/nodes/executors/nodes/endNode.ts`
- [ ] `src/nodes/executors/nodes/startNode.ts`

#### 4.3 组件
- [ ] `src/components/LogPanel.vue` - 时间过滤和显示

#### 4.4 其他工具和认证
- [ ] `src/composables/useFlowExecutor.ts` - 追踪ID生成
- [ ] `src/utils/performanceMonitor.ts` - 性能监控时间戳
- [ ] `src/nodes/auth/ReplayProtection.ts` - 时间戳验证

### 5. 更新测试（如有需要）
- 检查现有测试中的时间相关断言

### 6. 运行验证
- 运行 `pnpm run lint` 检查类型
- 运行 `pnpm run test` 确保测试通过
