# Tasks

* [x] Task 1: 安装并配置shadcn-vue NumberField组件
  - [x] SubTask 1.1: 使用npx shadcn-vue@latest add number-field命令安装组件
  - [x] SubTask 1.2: 验证组件安装成功，检查src/components/ui/number-field/目录

* [x] Task 2: 更新HTTP配置常量和Schema
  - [x] SubTask 2.1: 在src/config/httpConfig.ts中添加HTTP_DEFAULTS.retry默认值(默认为1)
  - [x] SubTask 2.2: 在src/config/nodeConfigSchemas.ts的http-node配置中添加retry字段

* [x] Task 3: 创建重试次数配置组件
  - [x] SubTask 3.1: 创建src/components/RetryCountField.vue组件
  - [x] SubTask 3.2: 使用NumberField组件实现数值输入
  - [x] SubTask 3.3: 添加减号(-)和加号(+)按钮
  - [x] SubTask 3.4: 实现数值验证逻辑(非负整数校验)
  - [x] SubTask 3.5: 添加错误提示显示

* [x] Task 4: 集成重试次数配置到节点配置面板
  - [x] SubTask 4.1: 在NodeConfig.vue中导入RetryCountField组件
  - [x] SubTask 4.2: 在HTTP节点配置区域添加重试次数配置项
  - [x] SubTask 4.3: 绑定nodeProperties.retry数据

* [x] Task 5: 实现后端重试执行逻辑
  - [x] SubTask 5.1: 在http-node.executor.ts中读取retry配置
  - [x] SubTask 5.2: 实现重试循环逻辑
  - [x] SubTask 5.3: 添加重试日志记录
  - [x] SubTask 5.4: 处理重试成功/失败的返回结果

* [x] Task 6: 编写单元测试
  - [x] SubTask 6.1: 为RetryCountField组件编写测试
  - [x] SubTask 6.2: 为http-node.executor重试逻辑编写测试

* [x] Task 7: 运行测试和代码检查
  - [x] SubTask 7.1: 运行pnpm run typecheck类型检查
  - [x] SubTask 7.2: 运行pnpm run lint代码规范检查
  - [x] SubTask 7.3: 运行pnpm run test单元测试

# Task Dependencies

* \[Task 3] depends on \[Task 1]

* \[Task 4] depends on \[Task 2, Task 3]

* \[Task 5] depends on \[Task 2]

* \[Task 6] depends on \[Task 3, Task 5]

* \[Task 7] depends on \[Task 4, Task 5, Task 6]

