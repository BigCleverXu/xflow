# Tasks

- [x] Task 1: 定义开关节点相关类型
  - [x] SubTask 1.1: 在 `src/types/model/node.ts` 中添加 SwitchOperator 枚举，包含等于、不等于、大于、小于、大于等于、小于等于、包含、不包含、为空、不为空、正则匹配等运算符
  - [x] SubTask 1.2: 添加 SwitchRule 接口，包含 id、label、sourceNodeId、sourceFieldPath、operator、targetType、targetNodeId、targetFieldPath、fixedValue、enabled 等字段
  - [x] SubTask 1.3: 添加 SwitchConditionGroup 接口，支持嵌套条件组，包含 id、logic（AND/OR）、rules（SwitchRule 数组）、groups（嵌套组数组）等字段

- [x] Task 2: 重构开关节点模型
  - [x] SubTask 2.1: 修改 SwitchLogicNodeModel 类，添加 getDefaultProperties 方法返回 switchRules 空数组和 enableDefaultOutput 为 true
  - [x] SubTask 2.2: 重写 getDefaultAnchor 方法，根据 switchRules 动态生成输出连接点，每个条件对应一个连接点，末尾添加默认连接点
  - [x] SubTask 2.3: 添加 getAnchorStyle 方法，为不同类型的连接点设置不同颜色（条件匹配为蓝色，默认为灰色）
  - [x] SubTask 2.4: 创建 SwitchLogicNodeView 类，自定义连接点渲染，显示条件标签

- [x] Task 3: 创建开关节点条件编辑器组件
  - [x] SubTask 3.1: 创建 `src/components/SwitchRuleEditor.vue` 组件，支持条件的添加、编辑、删除
  - [x] SubTask 3.2: 实现条件源属性选择器，支持选择上游节点输出字段
  - [x] SubTask 3.3: 实现运算符选择下拉框，显示所有支持的比较运算符
  - [x] SubTask 3.4: 实现目标值配置，支持固定值和节点属性两种模式
  - [x] SubTask 3.5: 实现条件优先级排序功能，添加上移、下移按钮
  - [x] SubTask 3.6: 实现条件复制、粘贴功能，使用浏览器剪贴板 API

- [x] Task 4: 实现条件组功能
  - [x] SubTask 4.1: 在 SwitchRuleEditor 组件中添加条件组创建功能
  - [x] SubTask 4.2: 实现条件组逻辑关系切换（AND/OR）
  - [x] SubTask 4.3: 实现条件组的折叠/展开显示
  - [x] SubTask 4.4: 实现嵌套条件组支持（最多 3 层）

- [x] Task 5: 更新节点配置面板
  - [x] SubTask 5.1: 在 NodeConfig.vue 中添加开关节点判断逻辑
  - [x] SubTask 5.2: 为开关节点集成 SwitchRuleEditor 组件
  - [x] SubTask 5.3: 添加 switchRules 属性的响应式绑定

- [x] Task 6: 重构开关节点执行器
  - [x] SubTask 6.1: 修改 executeSwitchNode 函数，支持按优先级顺序评估条件
  - [x] SubTask 6.2: 实现条件匹配逻辑，返回匹配的输出端口索引
  - [x] SubTask 6.3: 实现默认输出端口处理
  - [x] SubTask 6.4: 添加条件组评估逻辑，支持嵌套 AND/OR 运算

- [x] Task 7: 实现动态连接点更新机制
  - [x] SubTask 7.1: 在 NodeConfig.vue 保存配置时触发节点连接点更新
  - [x] SubTask 7.2: 使用 LogicFlow 的 setProperties 方法更新节点属性
  - [x] SubTask 7.3: 触发节点重绘以更新连接点位置

- [x] Task 8: 编写单元测试
  - [x] SubTask 8.1: 测试 SwitchRule 类型定义
  - [x] SubTask 8.2: 测试开关节点模型的动态连接点生成
  - [x] SubTask 8.3: 测试开关节点执行器的条件评估逻辑
  - [x] SubTask 8.4: 测试条件组的嵌套评估逻辑

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 3]
- [Task 5] depends on [Task 3]
- [Task 6] depends on [Task 1]
- [Task 7] depends on [Task 2, Task 5]
- [Task 8] depends on [Task 1, Task 2, Task 6]
