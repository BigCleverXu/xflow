# 执行日志系统优化计划

## 目标
在日志系统中添加执行时间（毫秒级）显示，执行时间应显示在日志类别标签的右侧并右对齐，确保执行时间不存储在日志消息字段中。

## 当前实现分析
- `LogEntry` 接口定义在 `src/types/model/log.d.ts`
- 日志存储在 `src/stores/log.ts`
- 日志显示组件在 `src/components/LogPanel.vue`
- 节点执行器在 `src/nodes/executors/nodes/` 目录下，当前执行时间嵌入在消息字符串中，如：`"开始节点 xxx: 执行成功 (123ms)"`

## 实施步骤

### 1. 更新 LogEntry 类型定义
- **文件**: `src/types/model/log.d.ts`
- **修改**: 在 `LogEntry` 接口中添加可选字段 `executionTime?: number`
- **说明**: 用于存储执行时间（毫秒），与 message 字段分离

### 2. 更新日志存储 (log store)
- **文件**: `src/stores/log.ts`
- **修改内容**:
  - 在 `WriteQueueItem` 接口中添加 `executionTime?: number`
  - 在 `addLog` 函数中添加 `executionTime` 参数
  - 在创建 `LogEntry` 对象时包含 `executionTime` 字段

### 3. 更新日志面板组件显示
- **文件**: `src/components/LogPanel.vue`
- **修改内容**:
  - 在类别标签右侧添加执行时间显示
  - 使用右对齐样式确保视觉对齐
  - 为执行时间添加适当的颜色和格式（如使用灰色字体显示 "123ms"）
  - 需要修改两处日志显示区域（虚拟滚动和普通模式）

### 4. 更新节点执行器
需要修改以下文件的日志调用，移除消息中的执行时间，改为通过 details 传递：
- `src/nodes/executors/nodes/startNode.ts`
- `src/nodes/executors/nodes/endNode.ts`
- `src/nodes/executors/nodes/delayNode.ts`
- `src/nodes/executors/nodes/switchNode.ts`
- `src/nodes/executors/nodes/conditionNode.ts`
- `src/nodes/executors/nodes/httpNode.ts`

### 5. 验证测试
- 运行 `pnpm run lint` 检查代码
- 运行 `pnpm run test` 确保测试通过
- 手动验证日志显示效果

## 预期效果
- 日志显示格式: `[时间] [级别] [类别] [执行时间ms] [消息]`
- 执行时间显示在类别标签右侧，使用右对齐
- 消息文本不再包含执行时间字符串
- 执行时间存储在独立的 `executionTime` 字段中
