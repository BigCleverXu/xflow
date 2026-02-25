# Tasks

- [x] Task 1: 扩展日志类型定义
  - [x] SubTask 1.1: 在 `log.d.ts` 中添加 FATAL 日志级别
  - [x] SubTask 1.2: 定义 LogCategory 类型（SYSTEM, EXECUTION, PERFORMANCE, AUDIT）
  - [x] SubTask 1.3: 扩展 LogEntry 接口，添加 category、source、traceId 等字段
  - [x] SubTask 1.4: 定义 LogConfig 接口，包含日志配置相关类型

- [x] Task 2: 实现日志存储层
  - [x] SubTask 2.1: 创建 `src/stores/logStorage.ts`，实现 IndexedDB 存储适配器
  - [x] SubTask 2.2: 实现内存缓存层，支持快速读写
  - [x] SubTask 2.3: 实现存储层接口，统一内存和持久化存储操作
  - [x] SubTask 2.4: 添加存储层单元测试

- [x] Task 3: 重构日志状态管理
  - [x] SubTask 3.1: 重构 `log.ts` store，支持分类存储
  - [x] SubTask 3.2: 实现日志轮转策略（基于数量和时间）
  - [x] SubTask 3.3: 实现异步批量写入机制
  - [x] SubTask 3.4: 添加日志配置管理功能
  - [x] SubTask 3.5: 保持 API 向后兼容

- [x] Task 4: 创建日志配置管理
  - [x] SubTask 4.1: 创建 `src/config/logConfig.ts`，定义默认配置
  - [x] SubTask 4.2: 实现配置持久化（localStorage）
  - [x] SubTask 4.3: 实现动态配置更新机制

- [x] Task 5: 集成性能监控
  - [x] SubTask 5.1: 重构 `performanceMonitor.ts`，与日志系统集成
  - [x] SubTask 5.2: 性能数据作为 PERFORMANCE 分类日志记录
  - [x] SubTask 5.3: 添加性能日志查询接口

- [x] Task 6: 更新日志组合式函数
  - [x] SubTask 6.1: 扩展 `useLogs.ts`，支持新增的日志功能
  - [x] SubTask 6.2: 添加分类过滤、高级查询接口
  - [x] SubTask 6.3: 添加日志导出功能
  - [x] SubTask 6.4: 添加日志统计接口

- [x] Task 7: 增强日志面板组件
  - [x] SubTask 7.1: 更新 `LogPanel.vue`，支持分类过滤 UI
  - [x] SubTask 7.2: 添加日志详情展开功能
  - [x] SubTask 7.3: 添加日志导出按钮和功能
  - [x] SubTask 7.4: 添加日志统计展示区域
  - [x] SubTask 7.5: 优化日志列表渲染性能（虚拟滚动）

- [x] Task 8: 更新节点执行器日志调用
  - [x] SubTask 8.1: 更新 `executors/index.ts`，使用新的日志 API
  - [x] SubTask 8.2: 为执行日志添加 traceId 追踪
  - [x] SubTask 8.3: 确保所有节点执行器正确记录日志

- [x] Task 9: 添加日志归档功能
  - [x] SubTask 9.1: 实现日志归档服务
  - [x] SubTask 9.2: 实现 JSON/CSV 格式导出
  - [x] SubTask 9.3: 添加归档文件下载功能

- [x] Task 10: 编写测试和文档
  - [x] SubTask 10.1: 编写日志存储层单元测试
  - [x] SubTask 10.2: 编写日志 store 单元测试
  - [x] SubTask 10.3: 编写日志功能集成测试

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1, Task 2]
- [Task 4] depends on [Task 1]
- [Task 5] depends on [Task 3]
- [Task 6] depends on [Task 3, Task 4]
- [Task 7] depends on [Task 6]
- [Task 8] depends on [Task 3]
- [Task 9] depends on [Task 3, Task 6]
- [Task 10] depends on [Task 1, Task 2, Task 3, Task 5, Task 6]

# Parallelizable Tasks
- Task 1 和 Task 4 可以并行执行
- Task 7 和 Task 8 可以并行执行（在 Task 6 完成后）
- Task 9 和 Task 10 可以部分并行执行
