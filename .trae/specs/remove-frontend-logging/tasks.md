# Tasks

## 核心移除任务

- [x] Task 1: 简化节点执行器类型定义
  - [x] SubTask 1.1: 修改 `src/types/executor.ts`，移除 NodeExecutionLog 接口和 ExecutorLogLevel 类型
  - [x] SubTask 1.2: 修改 NodeExecutionResult 接口，移除 logs 字段
  - [x] SubTask 1.3: 更新 createResult 函数签名，移除 logs 参数

- [x] Task 2: 重构节点执行器移除日志逻辑
  - [x] SubTask 2.1: 修改 `src/nodes/executors/nodes/startNode.ts`，移除所有日志相关代码
  - [x] SubTask 2.2: 修改 `src/nodes/executors/nodes/endNode.ts`，移除所有日志相关代码
  - [x] SubTask 2.3: 修改 `src/nodes/executors/nodes/httpNode.ts`，移除所有日志相关代码
  - [x] SubTask 2.4: 修改 `src/nodes/executors/nodes/conditionNode.ts`，移除所有日志相关代码
  - [x] SubTask 2.5: 修改 `src/nodes/executors/nodes/switchNode.ts`，移除所有日志相关代码
  - [x] SubTask 2.6: 修改 `src/nodes/executors/nodes/delayNode.ts`，移除所有日志相关代码

- [x] Task 3: 简化日志工具函数
  - [x] SubTask 3.1: 修改 `src/nodes/executors/utils/helpers.ts`，移除 getLogStore 函数
  - [x] SubTask 3.2: 更新 createResult 函数，移除 logs 参数

- [x] Task 4: 删除日志相关文件
  - [x] SubTask 4.1: 删除 `src/config/logConfig.ts` 文件
  - [x] SubTask 4.2: 删除 `src/stores/logStorage.ts` 文件
  - [x] SubTask 4.3: 删除 `src/utils/logFilterUtils.ts` 文件

- [x] Task 5: 重构日志Store为只读模式
  - [x] SubTask 5.1: 修改 `src/stores/log.ts`，移除所有日志写入相关方法（addLog, debug, info, warning, error, fatal, system, execution, performance, audit）
  - [x] SubTask 5.2: 移除 writeQueue 和 flushTimer 相关逻辑
  - [x] SubTask 5.3: 移除 logConfigManager 相关导入和配置
  - [x] SubTask 5.4: 保留从后端获取日志的方法（fetchLogs, fetchLogsByTraceId, fetchLogsByInstanceId）

- [x] Task 6: 重构性能监控模块
  - [x] SubTask 6.1: 修改 `src/utils/performanceMonitor.ts`，移除日志记录功能
  - [x] SubTask 6.2: 移除 getLogStore 和 logPerformance 相关代码
  - [x] SubTask 6.3: 保留性能数据收集功能（可选）

## 清理任务

- [x] Task 7: 清理日志相关导入和引用
  - [x] SubTask 7.1: 检查并移除所有文件中对已删除模块的导入
  - [x] SubTask 7.2: 移除未使用的日志相关类型导入
  - [x] SubTask 7.3: 更新 `src/types/api/index.ts` 中可能受影响的类型导出

- [x] Task 8: 更新日志展示组件
  - [x] SubTask 8.1: 确认 `src/components/LogPanel.vue` 仅使用后端日志数据
  - [x] SubTask 8.2: 移除组件中对已删除Store方法的调用

## 验证任务

- [x] Task 9: 代码验证和测试
  - [x] SubTask 9.1: 运行 TypeScript 类型检查，确保无类型错误
  - [x] SubTask 9.2: 运行 ESLint 检查，确保无未使用的导入
  - [x] SubTask 9.3: 运行项目构建，确保编译成功
  - [x] SubTask 9.4: 验证工作流执行功能正常，节点执行不再生成日志
  - [x] SubTask 9.5: 验证日志面板仍能正常显示后端日志

# Task Dependencies
- Task 1 应最先完成，为后续任务提供类型基础
- Task 2 依赖 Task 1
- Task 3 依赖 Task 1
- Task 4、Task 5、Task 6 可并行执行
- Task 7 依赖 Task 2、Task 3、Task 4、Task 5、Task 6
- Task 8 依赖 Task 5
- Task 9 依赖所有其他任务完成
