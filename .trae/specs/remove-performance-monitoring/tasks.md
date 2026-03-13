# Tasks

- [x] Task 1: 删除前端性能监控工具类
  - [x] SubTask 1.1: 删除 `src/utils/performanceMonitor.ts` 文件

- [x] Task 2: 清理前端入口文件中的性能监控初始化代码
  - [x] SubTask 2.1: 从 `src/main.ts` 中移除 performanceMonitor 导入
  - [x] SubTask 2.2: 从 `src/main.ts` 中移除性能监控启用逻辑

- [x] Task 3: 清理 useFlowExecutor 中的性能监控调用
  - [x] SubTask 3.1: 从 `src/composables/useFlowExecutor.ts` 中移除 performanceMonitor 导入
  - [x] SubTask 3.2: 移除 `executeFlow` 函数中的 `startOperation` 调用
  - [x] SubTask 3.3: 移除错误处理中的 `endOperation` 调用
  - [x] SubTask 3.4: 移除 `stopExecution` 和 `resetExecution` 函数中的 `clear` 调用

- [x] Task 4: 清理 useFlowAnimation 中的 FPS 监控功能
  - [x] SubTask 4.1: 移除 `fps` ref 和相关变量
  - [x] SubTask 4.2: 移除 `measureFPS` 函数
  - [x] SubTask 4.3: 移除 `startFPSMonitor` 和 `stopFPSMonitor` 函数
  - [x] SubTask 4.4: 移除动画函数中对 FPS 监控的调用
  - [x] SubTask 4.5: 从返回值中移除 `fps`、`startFPSMonitor`、`stopFPSMonitor`

- [x] Task 5: 更新日志类型定义，移除 PERFORMANCE 分类
  - [x] SubTask 5.1: 从 `src/types/model/log.d.ts` 的 LogCategory 类型中移除 'PERFORMANCE'
  - [x] SubTask 5.2: 从 `src/types/api/index.ts` 的 LogCategory 类型中移除 'PERFORMANCE'

- [x] Task 6: 更新后端日志实体，移除 PERFORMANCE 分类
  - [x] SubTask 6.1: 从 `backend/src/modules/workflow-execution-log/entities/workflow-execution-log.entity.ts` 的 LogCategory 枚举中移除 PERFORMANCE

- [x] Task 11: 更新 Prisma schema，移除 PERFORMANCE 分类
  - [x] SubTask 11.1: 从 `backend/prisma/schema.prisma` 的 LogCategory 枚举中移除 PERFORMANCE
  - [x] SubTask 11.2: 同步数据库 schema

- [x] Task 7: 清理日志存储中的性能分类统计
  - [x] SubTask 7.1: 从 `src/stores/log.ts` 的 categoryStats 中移除 performance 统计

- [x] Task 8: 清理日志面板组件中的性能分类相关 UI
  - [x] SubTask 8.1: 从 `src/components/LogPanel.vue` 的 CATEGORY_CONFIG 中移除 PERFORMANCE 配置
  - [x] SubTask 8.2: 从分类选项中移除性能选项
  - [x] SubTask 8.3: 从分类统计显示中移除性能统计

- [x] Task 9: 删除性能基准测试文件
  - [x] SubTask 9.1: 删除 `tests/performance-baseline.test.ts` 文件

- [x] Task 10: 清理测试文件中的性能监控 mock
  - [x] SubTask 10.1: 从 `tests/nodes/ConditionBranchSelection.test.ts` 中移除 performanceMonitor mock

# Task Dependencies

- Task 1 应首先完成，因为其他任务可能依赖该文件的存在
- Task 2-4 可以并行执行（都依赖 Task 1）
- Task 5-6 可以并行执行
- Task 7-8 依赖 Task 5（类型定义更新后才能正确更新代码）
- Task 9-10 可以并行执行
