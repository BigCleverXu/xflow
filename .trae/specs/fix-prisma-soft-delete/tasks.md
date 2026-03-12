# Tasks

- [x] Task 1: 实现 Prisma 软删除中间件
  - [x] SubTask 1.1: 创建软删除中间件核心逻辑
  - [x] SubTask 1.2: 实现查询自动过滤（findMany、findFirst、findUnique、count）
  - [x] SubTask 1.3: 实现删除自动转换为软删除（delete、deleteMany）
  - [x] SubTask 1.4: 支持 includeDeleted 选项查询已删除记录
  - [x] SubTask 1.5: 实现模型软删除字段自动检测
  - [x] SubTask 1.6: 确保事务中正确处理软删除

- [x] Task 2: 更新 WorkflowService 适配中间件
  - [x] SubTask 2.1: 移除 findAll 方法中的手动过滤逻辑（如有）
  - [x] SubTask 2.2: 更新 remove 方法使用中间件自动软删除
  - [x] SubTask 2.3: 更新 findOne 和 findByInstanceId 方法

- [x] Task 3: 更新 WorkflowVersionService 适配中间件
  - [x] SubTask 3.1: 检查并更新 create 方法中的工作流查询
  - [x] SubTask 3.2: 检查并更新 findByWorkflow 方法
  - [x] SubTask 3.3: 检查并更新其他查询方法

- [x] Task 4: 更新 WorkflowExecutionService 适配中间件
  - [x] SubTask 4.1: 检查并更新 create 方法中的工作流查询
  - [x] SubTask 4.2: 检查并更新 findByWorkflow 方法
  - [x] SubTask 4.3: 检查并更新其他查询方法

- [x] Task 5: 编写单元测试
  - [x] SubTask 5.1: 测试中间件查询过滤功能
  - [x] SubTask 5.2: 测试中间件删除转换功能
  - [x] SubTask 5.3: 测试 includeDeleted 选项
  - [x] SubTask 5.4: 测试事务中的软删除

- [x] Task 6: 验证和测试
  - [x] SubTask 6.1: 运行现有测试确保无回归
  - [x] SubTask 6.2: 手动测试工作流列表软删除功能
  - [x] SubTask 6.3: 验证已删除工作流不在列表中显示

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 1]
- [Task 5] depends on [Task 1, Task 2, Task 3, Task 4]
- [Task 6] depends on [Task 5]
