# Tasks

- [x] Task 1: 扩展BodyParamMapping类型定义
  - [x] SubTask 1.1: 在 `src/types/model/node.ts` 中修改 `BodyParamMapping` 接口
  - [x] SubTask 1.2: 添加 `valueType: 'node' | 'fixed'` 字段
  - [x] SubTask 1.3: 将 `sourceNodeId` 改为可选字段
  - [x] SubTask 1.4: 添加 `fixedValue?: string` 字段

- [x] Task 2: 修改BodyParamsEditor组件支持固定值
  - [x] SubTask 2.1: 添加模式切换按钮（使用Edit/Puzzle图标）
  - [x] SubTask 2.2: 实现模式切换逻辑
  - [x] SubTask 2.3: 固定值模式下显示Input输入框
  - [x] SubTask 2.4: 更新getValueSourceDisplay显示固定值
  - [x] SubTask 2.5: 更新hasValueSource判断逻辑
  - [x] SubTask 2.6: 更新验证逻辑支持固定值模式

- [x] Task 3: 修改HTTP请求执行器
  - [x] SubTask 3.1: 在 `src/nodes/executors/index.ts` 中更新bodyParams解析逻辑
  - [x] SubTask 3.2: 根据valueType区分节点属性和固定值
  - [x] SubTask 3.3: valueType为'fixed'时使用fixedValue

- [x] Task 4: 更新单元测试
  - [x] SubTask 4.1: 更新 `src/components/test/BodyParamsEditor.test.ts` 测试文件
  - [x] SubTask 4.2: 测试模式切换功能
  - [x] SubTask 4.3: 测试固定值输入功能
  - [x] SubTask 4.4: 确保所有测试通过

# Task Dependencies
- Task 2 依赖 Task 1 完成
- Task 3 依赖 Task 1 完成
- Task 4 依赖 Task 1-3 完成
