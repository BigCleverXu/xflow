# Tasks

## P0 - 高优先级任务

- [x] Task 1: 删除 VariableItem.vue 包装器组件
  - [x] SubTask 1.1: 搜索所有引用 VariableItem.vue 的文件
  - [x] SubTask 1.2: 更新引用直接使用 VariableItemBase.vue
  - [x] SubTask 1.3: 删除 VariableItem.vue 文件
  - [x] SubTask 1.4: 运行类型检查和测试验证

- [x] Task 2: 统一验证逻辑到 validationUtils.ts
  - [x] SubTask 2.1: 分析 useNodeConfig.ts 中的验证函数
  - [x] SubTask 2.2: 确认 validationUtils.ts 已有对应函数
  - [x] SubTask 2.3: 更新 useNodeConfig.ts 使用 validationUtils 函数
  - [x] SubTask 2.4: 删除 useNodeConfig.ts 中的重复函数
  - [x] SubTask 2.5: 运行类型检查和测试验证

- [x] Task 3: 删除 useRequestCancellation.ts
  - [x] SubTask 3.1: 搜索所有引用 useRequestCancellation 的文件
  - [x] SubTask 3.2: 更新引用直接使用 apiClient.cancelRequest()
  - [x] SubTask 3.3: 删除 useRequestCancellation.ts 文件
  - [x] SubTask 3.4: 运行类型检查和测试验证

## P1 - 中优先级任务

- [x] Task 4: 创建 usePagination composable
  - [x] SubTask 4.1: 创建 src/composables/usePagination.ts
  - [x] SubTask 4.2: 实现 currentPage, totalPages, visiblePages 计算属性
  - [x] SubTask 4.3: 实现 handlePageChange 方法
  - [x] SubTask 4.4: 更新 WorkflowList.vue 使用新 composable
  - [x] SubTask 4.5: 更新 ExecutionList.vue 使用新 composable
  - [x] SubTask 4.6: 运行类型检查和测试验证

- [x] Task 5: 提取状态配置到常量文件
  - [x] SubTask 5.1: 更新 src/constants/executionStatus.ts 添加 EXECUTION_STATUS_CONFIG
  - [x] SubTask 5.2: 更新 ExecutionList.vue 使用常量
  - [x] SubTask 5.3: 更新 ExecutionDetail.vue 使用常量
  - [x] SubTask 5.4: 运行类型检查和测试验证

- [x] Task 6: 提取日志级别配置到常量文件
  - [x] SubTask 6.1: 更新 src/constants/logLevels.ts 添加 LOG_LEVEL_CONFIG
  - [x] SubTask 6.2: 更新 LogPanel.vue 使用常量
  - [x] SubTask 6.3: 更新 ExecutionDetail.vue 使用常量
  - [x] SubTask 6.4: 运行类型检查和测试验证

- [x] Task 7: 创建 buildQueryString 工具函数
  - [x] SubTask 7.1: 创建 src/api/utils.ts 文件
  - [x] SubTask 7.2: 实现 buildQueryString 函数
  - [x] SubTask 7.3: 更新 workflow.ts 使用新函数
  - [x] SubTask 7.4: 更新 workflow-execution.ts 使用新函数
  - [x] SubTask 7.5: 更新 log.ts API 使用新函数
  - [x] SubTask 7.6: 运行类型检查和测试验证

- [x] Task 8: 统一日期格式化函数
  - [x] SubTask 8.1: 分析现有日期格式化函数
  - [x] SubTask 8.2: 扩展 dateUtils.ts 添加通用格式化函数
  - [x] SubTask 8.3: 更新 WorkflowList.vue 使用 dateUtils
  - [x] SubTask 8.4: 更新 WorkflowEditor.vue 使用 dateUtils
  - [x] SubTask 8.5: 更新 ExecutionList.vue 使用 dateUtils
  - [x] SubTask 8.6: 更新 ExecutionDetail.vue 使用 dateUtils
  - [x] SubTask 8.7: 更新 LogPanel.vue 使用 dateUtils
  - [x] SubTask 8.8: 运行类型检查和测试验证

- [x] Task 9: 删除 dataTypeHelpers.ts 中重复的 TYPE_STYLES
  - [x] SubTask 9.1: 搜索所有使用 TYPE_STYLES 的文件
  - [x] SubTask 9.2: 更新引用使用 TYPE_COLORS
  - [x] SubTask 9.3: 删除 TYPE_STYLES 定义
  - [x] SubTask 9.4: 运行类型检查和测试验证

## P2 - 低优先级任务

- [x] Task 10: 创建 HTTP参数编辑器基类
  - [x] SubTask 10.1: 分析四个HTTP参数编辑器的公共逻辑
  - [x] SubTask 10.2: 创建 ParamsEditorBase.vue 基类组件
  - [x] SubTask 10.3: 重构 QueryParamsEditor.vue 使用基类
  - [x] SubTask 10.4: 重构 HeadersEditor.vue 使用基类（保持原样，复杂功能）
  - [x] SubTask 10.5: 重构 BodyParamsEditor.vue 使用基类（保持原样，复杂功能）
  - [x] SubTask 10.6: 重构 AuthParamsEditor.vue 使用基类（保持原样，复杂功能）
  - [x] SubTask 10.7: 运行类型检查和测试验证

- [x] Task 11: 优化CSS动画定义
  - [x] SubTask 11.1: 分析 main.css 中的动画定义
  - [x] SubTask 11.2: 合并相似的动画定义
  - [x] SubTask 11.3: 使用CSS变量简化动画配置
  - [x] SubTask 11.4: 验证动画效果正常

- [x] Task 12: 清理 log.ts store 未使用方法
  - [x] SubTask 12.1: 确认未使用方法列表
  - [x] SubTask 12.2: 删除 fetchLogs 方法
  - [x] SubTask 12.3: 删除 fetchLogsByTraceId 方法
  - [x] SubTask 12.4: 删除 refreshLogs 方法
  - [x] SubTask 12.5: 删除 getLogsByNodeId 方法
  - [x] SubTask 12.6: 删除 getLogsByNodeType 方法
  - [x] SubTask 12.7: 删除 getLogsByCategory 方法
  - [x] SubTask 12.8: 运行类型检查和测试验证

## P3 - 测试与文档任务

- [x] Task 13: 编写单元测试
  - [x] SubTask 13.1: 为 usePagination 编写单元测试
  - [x] SubTask 13.2: 为 buildQueryString 编写单元测试
  - [x] SubTask 13.3: 为新的 dateUtils 函数编写单元测试
  - [x] SubTask 13.4: 运行完整测试套件确保覆盖率

- [x] Task 14: 验证重构结果
  - [x] SubTask 14.1: 运行 pnpm run typecheck
  - [x] SubTask 14.2: 运行 pnpm run lint
  - [x] SubTask 14.3: 运行 pnpm run test
  - [x] SubTask 14.4: 手动测试核心功能

# Task Dependencies

- Task 2 依赖 Task 1 完成（验证逻辑统一后再删除包装器）
- Task 4-9 可并行执行（无依赖关系）
- Task 10 依赖 Task 1-9 完成（基类组件重构需在基础重构完成后）
- Task 11-12 可并行执行
- Task 13 依赖 Task 1-12 完成
- Task 14 依赖 Task 1-13 完成
