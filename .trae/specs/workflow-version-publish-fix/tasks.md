# Tasks

- [x] Task 1: 扩展版本状态枚举

  - [x] SubTask 1.1: 在 `workflow-version.entity.ts` 中添加 `HISTORY` 状态到 `WorkflowVersionStatus` 枚举
  - [x] SubTask 1.2: 更新实体装饰器，确保枚举包含三个值

- [x] Task 2: 创建数据库迁移文件

  - [x] SubTask 2.1: 创建新的迁移文件，更新 `workflow_version` 表的 `status` 列枚举类型
  - [x] SubTask 2.2: 编写 `up` 方法，添加 `history` 到枚举
  - [x] SubTask 2.3: 编写 `down` 方法，移除 `history` 从枚举

- [x] Task 3: 实现版本发布服务方法

  - [x] SubTask 3.1: 在 `workflow-version.service.ts` 中创建 `publishVersion` 方法
  - [x] SubTask 3.2: 实现版本存在性验证逻辑
  - [x] SubTask 3.3: 实现当前发布版本查询逻辑
  - [x] SubTask 3.4: 实现历史版本状态转换逻辑
  - [x] SubTask 3.5: 实现目标版本状态更新逻辑
  - [x] SubTask 3.6: 实现工作流状态和当前版本号更新逻辑
  - [x] SubTask 3.7: 添加事务管理和错误处理

- [x] Task 4: 添加发布 API 端点

  - [x] SubTask 4.1: 在 `workflow-version.controller.ts` 中添加 `publish` 端点
  - [x] SubTask 4.2: 添加 Swagger API 文档注解
  - [x] SubTask 4.3: 实现请求参数验证

- [x] Task 5: 更新工作流发布逻辑

  - [x] SubTask 5.1: 修改 `workflow.service.ts` 中的 `publish` 方法，调用新的版本发布逻辑
  - [x] SubTask 5.2: 确保向后兼容性

- [x] Task 6: 编写单元测试

  - [x] SubTask 6.1: 为 `publishVersion` 方法编写测试用例
  - [x] SubTask 6.2: 测试发布新版本场景
  - [x] SubTask 6.3: 测试重发布历史版本场景
  - [x] SubTask 6.4: 测试重发布保存版本场景
  - [x] SubTask 6.5: 测试重复发布当前发布版本错误场景
  - [x] SubTask 6.6: 测试版本不存在错误场景
  - [x] SubTask 6.7: 测试工作流不存在错误场景

- [x] Task 7: 运行测试和验证
  - [x] SubTask 7.1: 运行数据库迁移
  - [x] SubTask 7.2: 运行单元测试确保所有测试通过
  - [x] SubTask 7.3: 手动测试发布功能
  - [x] SubTask 7.4: 验证版本状态流转正确性

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 3]
- [Task 5] depends on [Task 3]
- [Task 6] depends on [Task 3, Task 4]
- [Task 7] depends on [Task 1, Task 2, Task 3, Task 4, Task 5, Task 6]
