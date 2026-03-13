# Tasks

- [x] Task 1: 配置覆盖率排除 UI 组件
  - [x] SubTask 1.1: 更新 `vitest.config.ts` 排除 `src/components/ui/**` 目录
  - [x] SubTask 1.2: 验证配置生效，运行覆盖率检查确认排除成功

- [x] Task 2: 重构 workflow.service.ts 的 execute 方法
  - [x] SubTask 2.1: 提取 `validateWorkflowDefinition` 函数 - 验证工作流定义（检查开始/结束节点）
  - [x] SubTask 2.2: 提取 `validateInputVariables` 函数 - 验证输入变量（检查必填变量）
  - [x] SubTask 2.3: 提取 `prepareStartOutput` 函数 - 准备开始节点输出（类型转换）
  - [x] SubTask 2.4: 提取 `buildNodeMaps` 函数 - 构建节点映射（nodeMap, edgeMap, nodeDependencies）
  - [x] SubTask 2.5: 提取 `checkDependencies` 函数 - 检查节点依赖
  - [x] SubTask 2.6: 提取 `executeWithRetry` 函数 - 带重试的执行逻辑
  - [x] SubTask 2.7: 提取 `executeWithTimeout` 函数 - 带超时的执行逻辑
  - [x] SubTask 2.8: 提取 `executeNode` 核心逻辑为独立类或函数

- [x] Task 3: 重构 workflow.service.ts 的 executeWithProgress 方法
  - [x] SubTask 3.1: 复用 Task 2 中提取的函数
  - [x] SubTask 3.2: 添加取消检查逻辑的独立处理

- [x] Task 4: 为提取的函数编写单元测试
  - [x] SubTask 4.1: 编写 `validateWorkflowDefinition` 测试
  - [x] SubTask 4.2: 编写 `validateInputVariables` 测试
  - [x] SubTask 4.3: 编写 `prepareStartOutput` 测试
  - [x] SubTask 4.4: 编写 `buildNodeMaps` 测试
  - [x] SubTask 4.5: 编写 `checkDependencies` 测试
  - [x] SubTask 4.6: 编写 `executeWithRetry` 测试
  - [x] SubTask 4.7: 编写 `executeWithTimeout` 测试

- [x] Task 5: 配置 UI 组件集成测试环境
  - [x] SubTask 5.1: 检查项目中是否已配置 Playwright 或 Cypress
  - [x] SubTask 5.2: 如未配置，选择并安装合适的 E2E 测试框架
  - [x] SubTask 5.3: 创建 E2E 测试配置文件

- [x] Task 6: 编写关键 UI 组件的集成测试
  - [x] SubTask 6.1: 为 FlowEditor 组件编写集成测试
  - [x] SubTask 6.2: 为 NodeConfig 组件编写集成测试
  - [x] SubTask 6.3: 为 InputVariablesEditor 组件编写集成测试

- [x] Task 7: 验证最终结果
  - [x] SubTask 7.1: 运行前端测试确认覆盖率达标（排除 UI 组件后）
  - [x] SubTask 7.2: 运行后端测试确认重构后功能正常
  - [x] SubTask 7.3: 运行 E2E 测试确认 UI 组件功能正常

# Task Dependencies
- [Task 2] 和 [Task 3] 可并行进行，但需协调共享函数
- [Task 4] depends on [Task 2, Task 3]
- [Task 5] 和 [Task 1] 可并行进行
- [Task 6] depends on [Task 5]
- [Task 7] depends on [Task 1, Task 4, Task 6]
