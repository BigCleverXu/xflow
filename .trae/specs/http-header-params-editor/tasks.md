# Tasks

- [x] Task 1: 扩展HeaderParamMapping类型定义
  - [x] SubTask 1.1: 在 `src/types/model/node.ts` 中扩展HeaderParamMapping接口，添加valueType、sourceNodeId、sourceFieldPath、fixedValue字段
- [x] Task 2: 创建HeaderParamsEditor组件
  - [x] SubTask 2.1: 在 `src/components/` 目录下创建 `HeaderParamsEditor.vue` 组件
  - [x] SubTask 2.2: 实现表格结构，包含Key列、Value列（含模式切换）、操作列
  - [x] SubTask 2.3: 实现节点属性选择器功能，与BodyParamsEditor保持一致
  - [x] SubTask 2.4: 实现固定值输入模式
  - [x] SubTask 2.5: 实现添加/删除行功能
  - [x] SubTask 2.6: 实现Key重复验证和必填验证
- [x] Task 3: 注册HeaderParamsEditor组件
  - [x] SubTask 3.1: 在NodeConfig组件中注册header-params-editor类型
- [x] Task 4: 更新nodeConfigSchemas配置
  - [x] SubTask 4.1: 在 `src/config/nodeConfigSchemas.ts` 中添加header-params-editor类型配置
- [x] Task 5: 修改HTTP请求执行器支持请求头参数映射
  - [x] SubTask 5.1: 在 `src/nodes/executors/index.ts` 中添加解析headerParams的逻辑
  - [x] SubTask 5.2: 支持从上游节点获取属性值构建请求头
  - [x] SubTask 5.3: 支持固定值模式的请求头配置

# Task Dependencies
- Task 1 必须在Task 2之前完成，因为组件需要使用扩展后的类型定义
- Task 3 依赖于Task 2的完成
- Task 4 和 Task 5 可以与Task 2/3并行进行
- Task 5 依赖于Task 1的类型定义
