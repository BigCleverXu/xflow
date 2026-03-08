# Tasks

- [x] Task 1: 修复 WorkflowExecutionService.create 方法中的版本验证逻辑
  - [x] SubTask 1.1: 在 create 方法中添加 WorkflowVersion 仓库注入
  - [x] SubTask 1.2: 添加版本号验证逻辑，查询版本是否存在且属于指定工作流
  - [x] SubTask 1.3: 添加适当的错误处理和错误消息

- [x] Task 2: 修复 WorkflowExecutionService.start 方法中的版本状态验证
  - [x] SubTask 2.1: 在 start 方法中添加版本状态验证
  - [x] SubTask 2.2: 确保只有已发布的版本才能被执行
  - [x] SubTask 2.3: 添加适当的错误处理和错误消息

- [x] Task 3: 添加全面的单元测试
  - [x] SubTask 3.1: 添加版本验证相关的测试用例
    - 测试版本号不属于工作流的场景
    - 测试版本号不存在的场景
  - [x] SubTask 3.2: 添加版本状态验证相关的测试用例
    - 测试执行已发布版本的场景
    - 测试执行未发布版本的错误场景
  - [x] SubTask 3.3: 添加正常执行流程的测试用例
    - 测试正确执行指定版本的工作流

- [x] Task 4: 验证修复后的功能
  - [x] SubTask 4.1: 运行所有单元测试确保通过
  - [x] SubTask 4.2: 运行 lint 检查确保代码质量

# Task Dependencies
- Task 2 依赖 Task 1（需要先完成 create 方法的修复）
- Task 3 依赖 Task 1 和 Task 2（需要先完成代码修复才能编写测试）
- Task 4 依赖 Task 1、Task 2 和 Task 3（需要所有代码和测试完成后进行验证）
