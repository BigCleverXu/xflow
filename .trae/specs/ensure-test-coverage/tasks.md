# Tasks

- [x] Task 1: 运行前端测试并分析当前状态
  - [x] SubTask 1.1: 运行 `pnpm run test:run` 获取测试结果
  - [x] SubTask 1.2: 运行 `pnpm run test:run -- --coverage` 获取覆盖率报告
  - [x] SubTask 1.3: 分析失败的测试用例和覆盖率不足的模块

- [x] Task 2: 运行后端测试并分析当前状态
  - [x] SubTask 2.1: 运行 `cd backend && pnpm run test` 获取测试结果
  - [x] SubTask 2.2: 运行 `cd backend && pnpm run test:cov` 获取覆盖率报告
  - [x] SubTask 2.3: 分析失败的测试用例和覆盖率不足的模块

- [x] Task 3: 配置前端测试覆盖率阈值
  - [x] SubTask 3.1: 更新 `vitest.config.ts` 添加覆盖率阈值配置
  - [x] SubTask 3.2: 设置全局阈值 80%，关键功能阈值 100%

- [x] Task 4: 配置后端测试覆盖率阈值
  - [x] SubTask 4.1: 更新 `backend/jest.config.js` 添加覆盖率阈值配置
  - [x] SubTask 4.2: 设置全局阈值 80%，关键功能阈值 100%

- [x] Task 5: 修复失败的测试用例
  - [x] SubTask 5.1: 修复前端失败的测试用例
  - [x] SubTask 5.2: 修复后端失败的测试用例

- [x] Task 6: 补充测试用例以满足覆盖率要求
  - [x] SubTask 6.1: 为前端覆盖率不足的模块补充测试
  - [x] SubTask 6.2: 为后端覆盖率不足的模块补充测试

- [x] Task 7: 验证最终结果
  - [x] SubTask 7.1: 确认前端所有测试通过且覆盖率达标
  - [x] SubTask 7.2: 确认后端所有测试通过且覆盖率达标

# Task Dependencies
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 2]
- [Task 5] depends on [Task 1, Task 2]
- [Task 6] depends on [Task 3, Task 4, Task 5]
- [Task 7] depends on [Task 6]
