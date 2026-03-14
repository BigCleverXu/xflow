# Tasks

- [x] Task 1: 更新 Jest 配置以支持绝对路径解析
  - [x] SubTask 1.1: 修改 jest.config.js，添加 moduleNameMapper 配置
  - [x] SubTask 1.2: 验证 Jest 能够正确解析 `@/` 路径别名

- [x] Task 2: 重构 common 模块的引入路径
  - [x] SubTask 2.1: 更新 common 模块内部文件的引入路径
  - [x] SubTask 2.2: 更新 common 模块的测试文件引入路径

- [x] Task 3: 重构 prisma 模块的引入路径
  - [x] SubTask 3.1: 更新 prisma 模块内部文件的引入路径
  - [x] SubTask 3.2: 更新 prisma 模块的测试文件引入路径

- [x] Task 4: 重构 workflow 模块的引入路径
  - [x] SubTask 4.1: 更新 workflow 模块核心文件的引入路径
  - [x] SubTask 4.2: 更新 workflow 模块 executors 相关文件的引入路径
  - [x] SubTask 4.3: 更新 workflow 模块的测试文件引入路径

- [x] Task 5: 重构 workflow-execution 模块的引入路径
  - [x] SubTask 5.1: 更新 workflow-execution 模块核心文件的引入路径
  - [x] SubTask 5.2: 更新 workflow-execution 模块的测试文件引入路径

- [x] Task 6: 重构 workflow-execution-log 模块的引入路径
  - [x] SubTask 6.1: 更新 workflow-execution-log 模块核心文件的引入路径
  - [x] SubTask 6.2: 更新 workflow-execution-log 模块的测试文件引入路径

- [x] Task 7: 重构 workflow-snapshot 模块的引入路径
  - [x] SubTask 7.1: 更新 workflow-snapshot 模块核心文件的引入路径
  - [x] SubTask 7.2: 更新 workflow-snapshot 模块的测试文件引入路径

- [x] Task 8: 重构 workflow-status-history 模块的引入路径
  - [x] SubTask 8.1: 更新 workflow-status-history 模块核心文件的引入路径
  - [x] SubTask 8.2: 更新 workflow-status-history 模块的测试文件引入路径

- [x] Task 9: 重构 workflow-version 模块的引入路径
  - [x] SubTask 9.1: 更新 workflow-version 模块核心文件的引入路径
  - [x] SubTask 9.2: 更新 workflow-version 模块的测试文件引入路径

- [x] Task 10: 更新根目录文件的引入路径
  - [x] SubTask 10.1: 更新 app.module.ts 的引入路径
  - [x] SubTask 10.2: 更新 main.ts 的引入路径（如有相对路径）

- [x] Task 11: 运行完整测试验证
  - [x] SubTask 11.1: 执行 `pnpm run lint` 检查代码规范
  - [x] SubTask 11.2: 执行 `pnpm run typecheck` 检查类型错误
  - [x] SubTask 11.3: 执行 `pnpm run test` 运行所有单元测试
  - [x] SubTask 11.4: 执行 `pnpm run build` 验证构建成功

# Task Dependencies
- [Task 1] 无依赖，可优先执行
- [Task 2] - [Task 10] 可并行执行
- [Task 11] 依赖 [Task 1] - [Task 10] 全部完成
