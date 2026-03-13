# Tasks

- [x] Task 1: 为前端项目安装 ESLint 相关依赖
  - [x] SubTask 1.1: 安装 eslint 核心包
  - [x] SubTask 1.2: 安装 @typescript-eslint/parser 和 @typescript-eslint/eslint-plugin
  - [x] SubTask 1.3: 安装 eslint-plugin-vue（Vue 3 支持）
  - [x] SubTask 1.4: 安装 eslint-config-prettier 和 eslint-plugin-prettier

- [x] Task 2: 创建前端项目 ESLint 配置文件
  - [x] SubTask 2.1: 创建 .eslintrc.cjs 配置文件
  - [x] SubTask 2.2: 配置 Vue 3 解析器
  - [x] SubTask 2.3: 配置 TypeScript 解析器
  - [x] SubTask 2.4: 配置严格的未使用代码检测规则
  - [x] SubTask 2.5: 配置 Prettier 集成

- [x] Task 3: 更新前端项目 package.json 的 lint 命令
  - [x] SubTask 3.1: 更新 lint 命令为 ESLint 检查
  - [x] SubTask 3.2: 添加 lint:fix 命令用于自动修复
  - [x] SubTask 3.3: 添加 typecheck 命令用于类型检查

- [x] Task 4: 增强后端项目 ESLint 配置
  - [x] SubTask 4.1: 更新 @typescript-eslint/no-unused-vars 规则配置
  - [x] SubTask 4.2: 添加 varsIgnorePattern 配置
  - [x] SubTask 4.3: 添加 caughtErrorsIgnorePattern 配置
  - [x] SubTask 4.4: 添加 destructuredArrayIgnorePattern 配置

- [x] Task 5: 更新后端项目 package.json 的 lint 命令
  - [x] SubTask 5.1: 确认 lint 命令包含 --fix 参数支持
  - [x] SubTask 5.2: 添加 lint:check 命令用于仅检查不修复

- [x] Task 6: 创建/更新 .eslintignore 文件
  - [x] SubTask 6.1: 前端项目创建 .eslintignore 文件
  - [x] SubTask 6.2: 后端项目确认 .eslintignore 配置

- [x] Task 7: 验证配置正确性
  - [x] SubTask 7.1: 运行前端 lint 命令验证
  - [x] SubTask 7.2: 运行后端 lint 命令验证
  - [x] SubTask 7.3: 测试自动修复功能

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 7] depends on [Task 1, Task 2, Task 3, Task 4, Task 5, Task 6]
