# Tasks

- [x] Task 1: 分析项目文件使用情况并创建备份

  - [x] SubTask 1.1: 扫描 config 目录，确认 data-source.ts 和 database.config.ts 的使用场景
  - [x] SubTask 1.2: 扫描 common 目录，识别未使用的文件
  - [x] SubTask 1.3: 创建 .backup 目录，备份待删除文件

- [x] Task 2: 清理未使用的公共文件

  - [x] SubTask 2.1: 删除 common/entities/base.entity.ts（未被引用）
  - [x] SubTask 2.2: 删除 common/interfaces/response.interface.ts（未被引用）

- [x] Task 3: 编写 Controller 单元测试

  - [x] SubTask 3.1: 编写 workflow.controller.spec.ts
  - [x] SubTask 3.2: 编写 workflow-execution.controller.spec.ts
  - [x] SubTask 3.3: 编写 workflow-version.controller.spec.ts
  - [x] SubTask 3.4: 编写 workflow-snapshot.controller.spec.ts
  - [x] SubTask 3.5: 编写 workflow-node.controller.spec.ts
  - [x] SubTask 3.6: 编写 workflow-execution-log.controller.spec.ts
  - [x] SubTask 3.7: 编写 workflow-status-history.controller.spec.ts

- [x] Task 4: 编写 Node Executor 单元测试

  - [x] SubTask 4.1: 编写 condition-node.executor.spec.ts
  - [x] SubTask 4.2: 编写 http-node.executor.spec.ts
  - [x] SubTask 4.3: 编写 start-node.executor.spec.ts
  - [x] SubTask 4.4: 编写 switch-node.executor.spec.ts

- [x] Task 5: 运行测试并验证覆盖率

  - [x] SubTask 5.1: 运行所有单元测试
  - [x] SubTask 5.2: 检查测试覆盖率报告

- [x] Task 6: 系统功能验证
  - [x] SubTask 6.1: 执行 pnpm run build 验证构建
  - [x] SubTask 6.2: 执行 pnpm run lint 验证代码规范
  - [x] SubTask 6.3: 执行 pnpm run test 验证所有测试通过

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 5] depends on [Task 3, Task 4]
- [Task 6] depends on [Task 2, Task 5]
