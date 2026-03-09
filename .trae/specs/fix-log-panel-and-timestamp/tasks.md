# Tasks

## 后端改造任务

- [x] Task 1: 增强后端日志API筛选功能
  - [x] SubTask 1.1: 在workflow-execution-log.controller.ts中为findByInstanceId端点添加category查询参数
  - [x] SubTask 1.2: 在workflow-execution-log.service.ts的findByInstanceId方法中添加category筛选逻辑
  - [x] SubTask 1.3: 添加startTime和endTime时间范围筛选参数支持

- [x] Task 2: 修复日志时间戳记录逻辑
  - [x] SubTask 2.1: 修改workflow.service.ts中logNodeExecution函数，传递节点开始执行时间
  - [x] SubTask 2.2: 确保节点执行器在调用logExecution时传递正确的startTime
  - [x] SubTask 2.3: 修改WorkflowExecutionLogService.create方法，优先使用传入的logTime

## 前端改造任务

- [x] Task 3: 改造前端日志API客户端
  - [x] SubTask 3.1: 在src/api/log.ts中扩展getLogsByInstanceId函数，支持category参数
  - [x] SubTask 3.2: 添加startTime和endTime参数支持

- [x] Task 4: 改造前端日志Store
  - [x] SubTask 4.1: 在log.ts中添加setCategoryFilter方法触发后端筛选
  - [x] SubTask 4.2: 添加applyFilters方法统一处理筛选条件变化
  - [x] SubTask 4.3: 修改fetchLogsByInstanceId方法支持完整的筛选参数

- [x] Task 5: 改造日志面板组件
  - [x] SubTask 5.1: 修改LogPanel.vue中的handleCategoryChange，调用后端筛选
  - [x] SubTask 5.2: 修改handleLevelChange，调用后端筛选
  - [x] SubTask 5.3: 移除前端静态筛选逻辑filteredLogs，改用后端返回的数据
  - [x] SubTask 5.4: 确保筛选条件变化时正确触发后端API调用

## 验证任务

- [x] Task 6: 编写测试和验证
  - [x] SubTask 6.1: 验证后端日志API支持分类筛选
  - [x] SubTask 6.2: 验证日志时间戳为节点实际执行时间
  - [x] SubTask 6.3: 验证前端筛选功能正常工作
  - [x] SubTask 6.4: 验证多条件组合筛选正确

# Task Dependencies

- Task 1 应最先完成，为前端提供API支持
- Task 2 可与 Task 1 并行
- Task 3 依赖 Task 1
- Task 4 依赖 Task 3
- Task 5 依赖 Task 4
- Task 6 依赖所有其他任务完成
