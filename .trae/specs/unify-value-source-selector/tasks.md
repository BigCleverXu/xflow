# Tasks

- [x] Task 1: 创建通用 ValueSourceSelector 组件

  - [x] SubTask 1.1: 定义组件 Props 和 Events 接口
  - [x] SubTask 1.2: 实现图标切换按钮逻辑
  - [x] SubTask 1.3: 实现固定值输入模式 UI
  - [x] SubTask 1.4: 实现节点属性选择模式 UI（包含 Popover 和级联选择）
  - [x] SubTask 1.5: 实现数据类型标签显示
  - [x] SubTask 1.6: 实现清空选择功能
  - [x] SubTask 1.7: 添加样式类（固定值模式、节点属性模式、已选择状态）

- [x] Task 2: 重构 BodyParamsEditor 组件

  - [x] SubTask 2.1: 导入 ValueSourceSelector 组件
  - [x] SubTask 2.2: 替换值来源选择器部分代码（第 286-344 行）
  - [x] SubTask 2.3: 调整数据绑定逻辑
  - [x] SubTask 2.4: 保持验证逻辑不变
  - [x] SubTask 2.5: 测试参数添加、删除、编辑功能

- [x] Task 3: 重构 HeadersEditor 组件

  - [x] SubTask 3.1: 导入 ValueSourceSelector 组件
  - [x] SubTask 3.2: 替换值来源选择器部分代码（第 422-480 行）
  - [x] SubTask 3.3: 保持预设请求头的特殊逻辑
  - [x] SubTask 3.4: 测试预设请求头和自定义请求头功能

- [x] Task 4: 重构 InputNodeVariableItem 组件

  - [x] SubTask 4.1: 导入 ValueSourceSelector 组件
  - [x] SubTask 4.2: 添加图标切换按钮
  - [x] SubTask 4.3: 移除 Popover 中的"固定值"选项
  - [x] SubTask 4.4: 调整固定值输入逻辑
  - [x] SubTask 4.5: 测试变量添加、删除、编辑功能

- [x] Task 5: 重构 ConditionRuleEditor 组件

  - [x] SubTask 5.1: 导入 ValueSourceSelector 组件
  - [x] SubTask 5.2: 移除 targetType 的 Select 下拉框
  - [x] SubTask 5.3: 替换目标值选择器
  - [x] SubTask 5.4: 保持条件规则数据结构不变
  - [x] SubTask 5.5: 测试条件规则添加、删除、编辑功能

- [x] Task 6: 重构 SwitchRuleEditor 组件

  - [x] SubTask 6.1: 导入 ValueSourceSelector 组件
  - [x] SubTask 6.2: 替换目标值选择器
  - [x] SubTask 6.3: 保持开关规则数据结构不变
  - [x] SubTask 6.4: 测试开关规则添加、删除、编辑功能

- [x] Task 7: 编写单元测试

  - [x] SubTask 7.1: 为 ValueSourceSelector 组件编写单元测试
  - [x] SubTask 7.2: 测试图标切换功能
  - [x] SubTask 7.3: 测试固定值输入功能
  - [x] SubTask 7.4: 测试节点属性选择功能
  - [x] SubTask 7.5: 测试清空选择功能
  - [x] SubTask 7.6: 更新现有组件的单元测试

- [x] Task 8: 集成测试和验证
  - [x] SubTask 8.1: 测试 HTTP 请求节点的请求体参数配置
  - [x] SubTask 8.2: 测试 HTTP 请求节点的请求头配置
  - [x] SubTask 8.3: 测试输入变量的值来源选择
  - [x] SubTask 8.4: 测试条件规则的目标值选择
  - [x] SubTask 8.5: 测试开关规则的目标值选择
  - [x] SubTask 8.6: 验证所有场景下的交互一致性

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 1]
- [Task 5] depends on [Task 1]
- [Task 6] depends on [Task 1]
- [Task 7] depends on [Task 1, Task 2, Task 3, Task 4, Task 5, Task 6]
- [Task 8] depends on [Task 7]
