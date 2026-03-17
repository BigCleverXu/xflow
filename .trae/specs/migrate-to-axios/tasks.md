# Tasks

- [x] Task 1: 安装 axios 依赖并配置类型支持
  - [x] SubTask 1.1: 安装 axios 包
  - [x] SubTask 1.2: 配置 axios 类型声明

- [x] Task 2: 创建 axios 实例封装
  - [x] SubTask 2.1: 创建 axios 实例配置（baseURL、timeout、headers）
  - [x] SubTask 2.2: 实现请求拦截器（Authorization、Cache-Control）
  - [x] SubTask 2.3: 实现响应拦截器（数据解析、错误处理）
  - [x] SubTask 2.4: 保持与现有 ApiResponse 类型的兼容性

- [x] Task 3: 实现请求取消机制
  - [x] SubTask 3.1: 创建请求取消管理器（CancelToken/AbortController）
  - [x] SubTask 3.2: 实现重复请求取消逻辑
  - [x] SubTask 3.3: 创建 useRequestCancellation composable 用于组件卸载取消
  - [x] SubTask 3.4: 实现手动取消请求方法

- [x] Task 4: 实现加载状态管理
  - [x] SubTask 4.1: 创建请求加载状态 store
  - [x] SubTask 4.2: 在拦截器中自动管理加载状态
  - [x] SubTask 4.3: 提供 useLoading composable

- [x] Task 5: 统一错误提示处理
  - [x] SubTask 5.1: 整合现有 errorHandler 与 axios 拦截器
  - [x] SubTask 5.2: 实现网络错误自动提示
  - [x] SubTask 5.3: 实现业务错误自动提示
  - [x] SubTask 5.4: 实现超时错误自动提示

- [x] Task 6: 迁移现有 API 模块
  - [x] SubTask 6.1: 迁移 workflow.ts
  - [x] SubTask 6.2: 迁移 workflow-version.ts
  - [x] SubTask 6.3: 迁移 workflow-snapshot.ts
  - [x] SubTask 6.4: 迁移 workflow-execution.ts
  - [x] SubTask 6.5: 迁移 workflow-execution-log.ts
  - [x] SubTask 6.6: 迁移 log.ts

- [x] Task 7: 编写单元测试
  - [x] SubTask 7.1: 编写 axios 实例配置测试
  - [x] SubTask 7.2: 编写请求拦截器测试
  - [x] SubTask 7.3: 编写响应拦截器测试
  - [x] SubTask 7.4: 编写请求取消机制测试
  - [x] SubTask 7.5: 编写加载状态管理测试
  - [x] SubTask 7.6: 编写错误处理测试
  - [x] SubTask 7.7: 编写 API 模块测试

- [x] Task 8: 验证与优化
  - [x] SubTask 8.1: 运行现有测试确保功能正常
  - [x] SubTask 8.2: 运行 lint 和 typecheck
  - [x] SubTask 8.3: 检查测试覆盖率是否达标

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 4] depends on [Task 2]
- [Task 5] depends on [Task 2]
- [Task 6] depends on [Task 2, Task 3, Task 4, Task 5]
- [Task 7] depends on [Task 6]
- [Task 8] depends on [Task 7]
