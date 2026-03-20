# Tasks

## execute/executeWithProgress 重构任务

- [x] Task 1: 分析 execute 和 executeWithProgress 方法的代码结构
  - [x] SubTask 1.1: 读取 workflow.service.ts 文件
  - [x] SubTask 1.2: 识别 execute 方法 (624-822行) 的完整逻辑流程
  - [x] SubTask 1.3: 识别 executeWithProgress 方法 (824-1035行) 的完整逻辑流程
  - [x] SubTask 1.4: 标记公共逻辑和差异化逻辑

- [x] Task 2: 设计 executeWorkflowCore 私有方法
  - [x] SubTask 2.1: 确定公共参数列表
  - [x] SubTask 2.2: 设计回调函数接口 (进度回调、取消检查)
  - [x] SubTask 2.3: 确定返回值类型

- [x] Task 3: 实现 executeWorkflowCore 私有方法
  - [x] SubTask 3.1: 提取定义解析逻辑
  - [x] SubTask 3.2: 提取节点映射构建逻辑
  - [x] SubTask 3.3: 提取输入验证逻辑
  - [x] SubTask 3.4: 提取缓存初始化逻辑
  - [x] SubTask 3.5: 集成进度回调和取消检查

- [x] Task 4: 重构 execute 方法
  - [x] SubTask 4.1: 调用 executeWorkflowCore
  - [x] SubTask 4.2: 配置取消检查回调
  - [x] SubTask 4.3: 验证功能等价性

- [x] Task 5: 重构 executeWithProgress 方法
  - [x] SubTask 5.1: 调用 executeWorkflowCore
  - [x] SubTask 5.2: 配置进度回调
  - [x] SubTask 5.3: 验证功能等价性

- [x] Task 6: 验证和测试
  - [x] SubTask 6.1: 运行后端测试验证所有测试通过 (911 tests passed)
  - [x] SubTask 6.2: 运行 lint 检查 (csrf.middleware.spec.ts 有预存 lint 错误)
  - [x] SubTask 6.3: 运行 build 验证类型安全 (通过)
  - [x] SubTask 6.4: 验证代码重复率降低

# Task Dependencies

- Task 1 必须先完成（分析阶段）
- Task 2 依赖 Task 1
- Task 3 依赖 Task 2
- Task 4 和 Task 5 依赖 Task 3
- Task 6 依赖 Task 4 和 Task 5

# 预期产出

- 重构后的 workflow.service.ts 文件
- executeWorkflowCore 私有方法
- 所有单元测试通过
- 代码重复率从 >80% 降低到 <20%