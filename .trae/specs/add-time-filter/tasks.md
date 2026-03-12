# Tasks

- [x] Task 1: 添加 shadcn-vue date-picker 组件
  - [x] SubTask 1.1: 安装 date-picker 相关依赖（radix-vue 已通过 reka-ui 安装）
  - [x] SubTask 1.2: 创建 Calendar 组件 (`src/components/ui/calendar/`)
  - [x] SubTask 1.3: 创建 DatePicker 组件 (`src/components/ui/date-picker/`)
  - [x] SubTask 1.4: 创建时间选择器支持（时、分、秒选择）

- [x] Task 2: 后端 API 添加时间筛选参数支持
  - [x] SubTask 2.1: 更新 `QueryWorkflowExecutionDto` 添加 startTime 和 endTime 字段
  - [x] SubTask 2.2: 更新 `workflow-execution.service.ts` 添加时间筛选逻辑
  - [x] SubTask 2.3: 更新 Controller 添加 API 文档

- [x] Task 3: 前端 API 层更新
  - [x] SubTask 3.1: 更新 `WorkflowExecutionListParams` 接口添加时间参数
  - [x] SubTask 3.2: 更新 `workflowExecutionApi.list` 方法传递时间参数

- [x] Task 4: ExecutionList.vue 添加时间筛选 UI
  - [x] SubTask 4.1: 添加开始时间和结束时间选择器组件
  - [x] SubTask 4.2: 实现时间格式验证（开始时间不能大于结束时间）
  - [x] SubTask 4.3: 实现筛选条件 URL 持久化
  - [x] SubTask 4.4: 实现多条件组合筛选逻辑
  - [x] SubTask 4.5: 添加清空筛选条件功能

- [x] Task 5: 测试验证
  - [x] SubTask 5.1: 验证时间筛选功能正常工作
  - [x] SubTask 5.2: 验证 URL 持久化功能
  - [x] SubTask 5.3: 验证多条件组合筛选

# Task Dependencies
- [Task 2] 和 [Task 3] 可以并行执行
- [Task 4] 依赖 [Task 1] 和 [Task 3]
- [Task 5] 依赖 [Task 1-4] 全部完成
