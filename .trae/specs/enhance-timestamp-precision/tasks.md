# Tasks

- [x] Task 1: 创建时间戳转换工具函数
  - [x] SubTask 1.1: 在 `src/utils/dateUtils.ts` 中添加 `toTimestamp17` 函数（Date 转 17位时间戳）
  - [x] SubTask 1.2: 在 `src/utils/dateUtils.ts` 中添加 `fromTimestamp17` 函数（17位时间戳转 Date）
  - [x] SubTask 1.3: 在 `src/utils/dateUtils.ts` 中添加 `formatTimestamp17` 函数（17位时间戳格式化显示）
  - [x] SubTask 1.4: 在后端创建对应的工具函数 `backend/src/common/utils/timestamp.util.ts`

- [x] Task 2: 更新后端实体定义
  - [x] SubTask 2.1: 修改 `workflow-execution-log.entity.ts` 中的 `logTime` 字段为 varchar(17)
  - [x] SubTask 2.2: 修改 `workflow-execution.entity.ts` 中的 `startTime` 和 `endTime` 字段为 varchar(17)
  - [x] SubTask 2.3: 修改 `workflow-node-execution-log.entity.ts` 中的 `startTime` 和 `endTime` 字段为 varchar(17)

- [x] Task 3: 更新后端 DTO 定义
  - [x] SubTask 3.1: 修改 `create-workflow-execution-log.dto.ts` 中的 `logTime` 字段类型
  - [x] SubTask 3.2: 修改 `node-execution-log.dto.ts` 中的 `startTime` 和 `endTime` 字段类型
  - [x] SubTask 3.3: 修改 `execution-progress.dto.ts` 中的 `startTime` 和 `endTime` 字段类型

- [x] Task 4: 更新后端服务逻辑
  - [x] SubTask 4.1: 更新 `workflow-execution-log.service.ts` 中的时间处理逻辑
  - [x] SubTask 4.2: 更新 `workflow-execution.service.ts` 中的时间处理逻辑
  - [x] SubTask 4.3: 更新 `workflow.service.ts` 中的时间处理逻辑
  - [x] SubTask 4.4: 更新所有后端节点执行器中的时间处理逻辑

- [x] Task 5: 更新前端类型定义
  - [x] SubTask 5.1: 更新 `src/types/model/log.d.ts` 中的 `timestamp` 字段类型
  - [x] SubTask 5.2: 更新 `src/types/api.ts` 或 `src/types/api/index.ts` 中的相关时间字段类型

- [x] Task 6: 更新前端组件
  - [x] SubTask 6.1: 更新 `LogPanel.vue` 中的时间显示逻辑
  - [x] SubTask 6.2: 更新 `ExecutionDetail.vue` 中的时间显示逻辑
  - [x] SubTask 6.3: 更新 `ExecutionList.vue` 中的时间显示逻辑

- [x] Task 7: 更新前端 Store 和 API
  - [x] SubTask 7.1: 更新 `src/stores/log.ts` 中的时间处理逻辑
  - [x] SubTask 7.2: 更新 `src/api/log.ts` 中的时间处理逻辑
  - [x] SubTask 7.3: 更新 `src/composables/useFlowExecutor.ts` 中的时间处理逻辑

- [x] Task 8: 创建数据库迁移脚本
  - [x] SubTask 8.1: 创建迁移脚本将现有 datetime 数据转换为17位时间戳

- [x] Task 9: 更新测试文件
  - [x] SubTask 9.1: 更新后端单元测试中的时间字段断言
  - [x] SubTask 9.2: 更新前端测试中的时间字段断言

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 1, Task 2, Task 3]
- [Task 5] depends on [Task 1]
- [Task 6] depends on [Task 5]
- [Task 7] depends on [Task 5]
- [Task 8] depends on [Task 2, Task 3]
- [Task 9] depends on [Task 4, Task 6, Task 7]
