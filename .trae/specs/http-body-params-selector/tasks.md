# Tasks

- [x] Task 1: 定义请求体参数映射类型
  - [x] SubTask 1.1: 在 `src/types/model/node.ts` 中添加 `BodyParamMapping` 接口定义
  - [x] SubTask 1.2: 接口包含 id、key、sourceNodeId、sourceFieldPath 字段

- [x] Task 2: 创建请求体参数编辑器组件
  - [x] SubTask 2.1: 创建 `src/components/BodyParamsEditor.vue` 组件
  - [x] SubTask 2.2: 实现表格布局，包含Key和Value两列
  - [x] SubTask 2.3: 实现添加、删除行的功能
  - [x] SubTask 2.4: Key列使用Input组件支持手动输入
  - [x] SubTask 2.5: Value列使用级联选择器选择上游节点属性
  - [x] SubTask 2.6: 集成useUpstreamNodes获取上游节点列表

- [x] Task 3: 更新节点配置Schema
  - [x] SubTask 3.1: 在 `src/config/nodeConfigSchemas.ts` 中为http-request添加bodyParams字段
  - [x] SubTask 3.2: 添加新的字段类型 `body-params-editor`

- [x] Task 4: 集成编辑器到节点配置面板
  - [x] SubTask 4.1: 在 `src/components/NodeConfig.vue` 中添加对body-params-editor类型的支持
  - [x] SubTask 4.2: 导入并使用BodyParamsEditor组件
  - [x] SubTask 4.3: 确保数据双向绑定正确工作

- [x] Task 5: 修改HTTP请求执行器
  - [x] SubTask 5.1: 在 `src/nodes/executors/index.ts` 的executeHttpRequestNode中添加bodyParams解析逻辑
  - [x] SubTask 5.2: 从上游节点输出中获取参数值
  - [x] SubTask 5.3: 构建JSON请求体

- [x] Task 6: 实现实时验证功能
  - [x] SubTask 6.1: 在BodyParamsEditor组件中实现Key重复检测
  - [x] SubTask 6.2: 实现空值验证
  - [x] SubTask 6.3: 在保存时进行完整性验证

- [x] Task 7: 编写单元测试
  - [x] SubTask 7.1: 创建 `src/components/test/BodyParamsEditor.test.ts` 测试文件
  - [x] SubTask 7.2: 测试组件渲染和基本交互
  - [x] SubTask 7.3: 测试参数添加、删除功能
  - [x] SubTask 7.4: 测试上游节点属性选择功能
  - [x] SubTask 7.5: 测试HTTP请求执行器的参数映射解析
  - [x] SubTask 7.6: 确保所有测试通过

# Task Dependencies
- Task 2 依赖 Task 1 完成
- Task 4 依赖 Task 2 和 Task 3 完成
- Task 5 依赖 Task 1 完成
- Task 6 依赖 Task 2 完成
- Task 7 依赖 Task 1-6 完成
