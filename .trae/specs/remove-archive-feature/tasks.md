# Tasks

- [x] Task 1: 修改后端实体和类型定义
  - [x] SubTask 1.1: 修改 workflow.entity.ts，移除 ARCHIVED 枚举值
  - [x] SubTask 1.2: 修改 workflow.controller.ts，移除 archive 端点
  - [x] SubTask 1.3: 修改 workflow.service.ts，移除 archive 方法

- [x] Task 2: 修改前端类型定义
  - [x] SubTask 2.1: 修改 src/types/api.ts，移除 'archived' 状态
  - [x] SubTask 2.2: 修改 src/types/api/index.ts，移除 'archived' 状态

- [x] Task 3: 修改前端API层
  - [x] SubTask 3.1: 修改 src/api/workflow.ts，移除 archive API 方法

- [x] Task 4: 修改前端UI组件
  - [x] SubTask 4.1: 修改 WorkflowList.vue，移除归档筛选选项和归档按钮
  - [x] SubTask 4.2: 修改 WorkflowEditor.vue，移除归档状态显示

- [x] Task 5: 修改单元测试
  - [x] SubTask 5.1: 修改 workflow.service.spec.ts，移除 archive 相关测试用例

- [x] Task 6: 更新API文档
  - [x] SubTask 6.1: 修改 backend/docs/API.md，移除归档接口文档

# Task Dependencies
- Task 2 依赖 Task 1（类型定义需要与后端保持一致）
- Task 3 依赖 Task 2（API层依赖类型定义）
- Task 4 依赖 Task 3（UI组件依赖API方法）
- Task 5 可以与 Task 1-4 并行执行
- Task 6 可以与 Task 1-4 并行执行
