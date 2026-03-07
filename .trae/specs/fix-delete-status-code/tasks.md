# Tasks

- [x] Task 1: 修改workflow.controller.ts删除接口
  - [x] SubTask 1.1: 移除 @HttpCode(HttpStatus.NO_CONTENT) 装饰器
  - [x] SubTask 1.2: 修改 @ApiResponse 装饰器状态码为200
  - [x] SubTask 1.3: 修改 remove 方法返回类型为 Promise<null>
  - [x] SubTask 1.4: 修改 remove 方法返回 null

- [x] Task 2: 更新单元测试
  - [x] SubTask 2.1: 修改 workflow.service.spec.ts 中删除接口测试用例的断言

- [x] Task 3: 验证修复效果
  - [x] SubTask 3.1: 启动后端服务，测试删除接口返回200状态码
  - [x] SubTask 3.2: 验证前端删除工作流时显示"删除成功"提示

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1, Task 2]
