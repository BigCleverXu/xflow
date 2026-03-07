# Tasks

- [x] Task 1: 创建后端 .env 文件并定义数据库环境变量

  - [x] SubTask 1.1: 在 backend 目录下创建 .env 文件
  - [x] SubTask 1.2: 定义 DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD, DB_DATABASE 环境变量

- [x] Task 2: 修改数据库配置文件以读取环境变量

  - [x] SubTask 2.1: 安装 @nestjs/config 包（如未安装）
  - [x] SubTask 2.2: 修改 database.config.ts 使用环境变量
  - [x] SubTask 2.3: 关闭 synchronize 和 dropSchema 选项

- [x] Task 3: 创建初始迁移文件

  - [x] SubTask 3.1: 创建 workflow 表迁移
  - [x] SubTask 3.2: 创建 workflow_version 表迁移
  - [x] SubTask 3.3: 创建 workflow_node 表迁移
  - [x] SubTask 3.4: 创建 workflow_snapshot 表迁移
  - [x] SubTask 3.5: 创建 workflow_execution 表迁移
  - [x] SubTask 3.6: 创建 workflow_execution_log 表迁移
  - [x] SubTask 3.7: 创建 workflow_status_history 表迁移

- [x] Task 4: 在 package.json 中添加迁移命令

  - [x] SubTask 4.1: 添加 migration:generate 命令
  - [x] SubTask 4.2: 添加 migration:run 命令
  - [x] SubTask 4.3: 添加 migration:revert 命令
  - [x] SubTask 4.4: 添加 migration:show 命令

- [x] Task 5: 更新 app.module.ts 支持 ConfigModule
  - [x] SubTask 5.1: 导入 ConfigModule
  - [x] SubTask 5.2: 配置 TypeOrmModule 使用异步配置

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 5] depends on [Task 2]
