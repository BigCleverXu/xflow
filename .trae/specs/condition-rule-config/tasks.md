# Tasks

- [x] Task 1: 定义条件规则数据类型
  - [x] SubTask 1.1: 在 `src/types/model/node.ts` 中定义 `ConditionOperator` 枚举类型
  - [x] SubTask 1.2: 定义 `ConditionRule` 接口，包含源属性、运算符、目标值等字段
  - [x] SubTask 1.3: 定义 `TargetType` 类型（'node' | 'fixed'）

- [x] Task 2: 创建条件规则编辑器组件
  - [x] SubTask 2.1: 创建 `src/components/ConditionRuleEditor.vue` 组件文件
  - [x] SubTask 2.2: 实现源属性选择器（复用 InputNodeVariableItem 的级联选择逻辑）
  - [x] SubTask 2.3: 实现运算符下拉选择器
  - [x] SubTask 2.4: 实现目标值类型切换（节点属性/固定值）
  - [x] SubTask 2.5: 实现目标节点属性选择器
  - [x] SubTask 2.6: 实现固定值输入框
  - [x] SubTask 2.7: 实现规则添加/删除功能
  - [x] SubTask 2.8: 实现规则预览显示

- [x] Task 3: 更新条件节点模型
  - [x] SubTask 3.1: 修改 `ConditionLogicNodeModel` 的 `getDefaultProperties()` 方法
  - [x] SubTask 3.2: 添加 `conditionRules` 默认属性

- [x] Task 4: 集成到 NodeConfig 组件
  - [x] SubTask 4.1: 在 `NodeConfig.vue` 中导入 ConditionRuleEditor 组件
  - [x] SubTask 4.2: 为 'condition-logic' 节点类型添加条件规则编辑器配置区域
  - [x] SubTask 4.3: 实现 conditionRules 属性的双向绑定
  - [x] SubTask 4.4: 保存时将规则序列化到节点属性

- [x] Task 5: 验证与测试
  - [x] SubTask 5.1: 验证源属性选择功能正常工作
  - [x] SubTask 5.2: 验证运算符选择功能正常工作
  - [x] SubTask 5.3: 验证目标值配置功能正常工作
  - [x] SubTask 5.4: 验证规则保存和加载功能正常工作

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 4] depends on [Task 2]
- [Task 5] depends on [Task 4]
