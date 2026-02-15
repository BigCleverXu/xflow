# Tasks

- [x] Task 1: 安装和配置 shadcn-vue Cascader 组件
  - [x] SubTask 1.1: 检查项目是否已安装 radix-vue（Cascader 的依赖）
  - [x] SubTask 1.2: 安装 shadcn-vue Cascader 组件（如未安装）
  - [x] SubTask 1.3: 验证 Cascader 组件可正常使用

- [x] Task 2: 扩展类型定义
  - [x] SubTask 2.1: 扩展 `FieldMapping` 接口，添加 `isFixedValue` 和 `fixedValue` 字段
  - [x] SubTask 2.2: 定义级联选择器的选项数据结构类型

- [x] Task 3: 创建级联选择器输入字段组件
  - [x] SubTask 3.1: 创建 `CascaderInputSelector.vue` 组件基础结构
  - [x] SubTask 3.2: 实现上游节点数据转换为级联选项的逻辑
  - [x] SubTask 3.3: 实现级联选择器的单选功能
  - [x] SubTask 3.4: 实现固定值输入模式
  - [x] SubTask 3.5: 实现模式切换功能（级联选择/固定值输入）
  - [x] SubTask 3.6: 实现取消链接/清除选择功能

- [x] Task 4: 重构 InputFieldSelector 组件
  - [x] SubTask 4.1: 重构组件以集成新的级联选择器
  - [x] SubTask 4.2: 保持 v-model 双向绑定兼容性
  - [x] SubTask 4.3: 实现已选字段的可视化展示
  - [x] SubTask 4.4: 实现多字段添加功能

- [x] Task 5: 适配 NodeConfig 组件
  - [x] SubTask 5.1: 更新 NodeConfig.vue 以适配新组件
  - [x] SubTask 5.2: 验证配置保存和加载功能正常

- [x] Task 6: 样式和响应式设计优化
  - [x] SubTask 6.1: 确保与现有 UI 组件样式一致
  - [x] SubTask 6.2: 实现响应式布局适配
  - [x] SubTask 6.3: 优化类型标签显示样式

- [x] Task 7: 测试和验证
  - [x] SubTask 7.1: 验证级联选择功能正常工作
  - [x] SubTask 7.2: 验证固定值输入功能正常工作
  - [x] SubTask 7.3: 验证取消链接功能正常工作
  - [x] SubTask 7.4: 验证配置保存和加载正常工作

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1, Task 2]
- [Task 4] depends on [Task 3]
- [Task 5] depends on [Task 4]
- [Task 6] depends on [Task 4]
- [Task 7] depends on [Task 5, Task 6]
