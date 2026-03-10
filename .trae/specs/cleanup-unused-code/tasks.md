# Tasks

- [x] Task 1: 分析前端代码中的未使用导入语句
  - [x] SubTask 1.1: 扫描 src/ 目录下所有 .ts 和 .vue 文件
  - [x] SubTask 1.2: 使用静态分析工具识别未使用的 import
  - [x] SubTask 1.3: 生成未使用导入的报告列表

- [x] Task 2: 分析前端代码中的未使用函数和方法
  - [x] SubTask 2.1: 扫描所有导出的函数和方法
  - [x] SubTask 2.2: 检查每个函数/方法的引用次数
  - [x] SubTask 2.3: 识别未使用的 composables 和工具函数
  - [x] SubTask 2.4: 生成未使用函数的报告列表

- [x] Task 3: 分析前端代码中的未使用组件
  - [x] SubTask 3.1: 扫描所有 Vue 组件
  - [x] SubTask 3.2: 检查组件在项目中的使用情况
  - [x] SubTask 3.3: 识别未使用的 UI 组件
  - [x] SubTask 3.4: 生成未使用组件的报告列表

- [x] Task 4: 分析前端代码中的未使用类型和接口
  - [x] SubTask 4.1: 扫描 src/types/ 目录下的所有类型定义
  - [x] SubTask 4.2: 检查每个类型/接口的引用情况
  - [x] SubTask 4.3: 生成未使用类型的报告列表

- [x] Task 5: 分析后端代码中的未使用导入语句
  - [x] SubTask 5.1: 扫描 backend/src/ 目录下所有 .ts 文件
  - [x] SubTask 5.2: 识别未使用的 import
  - [x] SubTask 5.3: 生成未使用导入的报告列表

- [x] Task 6: 分析后端代码中的未使用服务方法和DTO
  - [x] SubTask 6.1: 扫描所有 Service 类的方法
  - [x] SubTask 6.2: 检查方法在 Controller 或其他 Service 中的调用情况
  - [x] SubTask 6.3: 识别未使用的 DTO 类和字段
  - [x] SubTask 6.4: 生成未使用方法和DTO的报告列表

- [x] Task 7: 分析未使用的API接口
  - [x] SubTask 7.1: 列出所有后端 API 端点
  - [x] SubTask 7.2: 检查前端 API 客户端中的调用情况
  - [x] SubTask 7.3: 识别未被调用的 API 端点
  - [x] SubTask 7.4: 生成未使用API的报告列表

- [x] Task 8: 执行前端代码清理
  - [x] SubTask 8.1: 移除未使用的 import 语句
  - [x] SubTask 8.2: 移除未使用的函数和方法
  - [x] SubTask 8.3: 移除未使用的组件
  - [x] SubTask 8.4: 移除未使用的类型和接口

- [x] Task 9: 执行后端代码清理
  - [x] SubTask 9.1: 移除未使用的 import 语句
  - [x] SubTask 9.2: 移除未使用的服务方法
  - [x] SubTask 9.3: 移除未使用的 DTO 字段
  - [x] SubTask 9.4: 移除未使用的 API 端点（需确认）

- [x] Task 10: 验证清理结果
  - [x] SubTask 10.1: 运行前端单元测试 (pnpm run test)
  - [x] SubTask 10.2: 运行前端代码检查 (pnpm run lint)
  - [x] SubTask 10.3: 运行前端构建 (pnpm run build)
  - [x] SubTask 10.4: 运行后端单元测试
  - [x] SubTask 10.5: 运行后端代码检查
  - [x] SubTask 10.6: 运行后端构建

- [x] Task 11: 生成清理报告
  - [x] SubTask 11.1: 汇总所有删除的内容
  - [x] SubTask 11.2: 记录删除原因和影响范围
  - [x] SubTask 11.3: 生成最终清理报告

# Task Dependencies
- [Task 8] depends on [Task 1, Task 2, Task 3, Task 4]
- [Task 9] depends on [Task 5, Task 6, Task 7]
- [Task 10] depends on [Task 8, Task 9]
- [Task 11] depends on [Task 10]
