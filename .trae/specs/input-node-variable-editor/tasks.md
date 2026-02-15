# Tasks

- [x] Task 1: 扩展类型定义
  - [x] SubTask 1.1: 扩展 `InputVariable` 接口，添加 `sourceNodeId` 字段
  - [x] SubTask 1.2: 扩展 `InputVariable` 接口，添加 `sourceFieldPath` 字段
  - [x] SubTask 1.3: 扩展 `InputVariable` 接口，添加 `isFixedValue` 字段
  - [x] SubTask 1.4: 扩展 `InputVariable` 接口，添加 `fixedValue` 字段

- [x] Task 2: 创建输入节点变量项组件
  - [x] SubTask 2.1: 创建 `InputNodeVariableItem.vue` 组件基础结构
  - [x] SubTask 2.2: 实现变量名称输入和类型选择功能
  - [x] SubTask 2.3: 实现必填状态切换功能
  - [x] SubTask 2.4: 实现值来源级联选择器
  - [x] SubTask 2.5: 实现固定值输入功能
  - [x] SubTask 2.6: 实现嵌套对象属性支持

- [x] Task 3: 重构 InputFieldSelector 组件
  - [x] SubTask 3.1: 重构组件以支持变量定义模式
  - [x] SubTask 3.2: 集成 InputNodeVariableItem 组件
  - [x] SubTask 3.3: 实现添加变量功能
  - [x] SubTask 3.4: 保持 v-model 双向绑定兼容性

- [x] Task 4: 更新 NodeConfig 组件
  - [x] SubTask 4.1: 更新数据绑定以使用 InputVariable 类型
  - [x] SubTask 4.2: 验证配置保存和加载功能

- [x] Task 5: 测试和验证
  - [x] SubTask 5.1: 验证变量定义功能正常
  - [x] SubTask 5.2: 验证级联选择功能正常
  - [x] SubTask 5.3: 验证固定值输入功能正常
  - [x] SubTask 5.4: 验证嵌套对象属性功能正常

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 4] depends on [Task 3]
- [Task 5] depends on [Task 4]
