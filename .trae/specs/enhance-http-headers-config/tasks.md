# Tasks

- [x] Task 1: 创建 HeaderItem.vue 组件
  - [x] SubTask 1.1: 定义组件 Props（header、index、isEditing、presetHeaders）
  - [x] SubTask 1.2: 实现请求头项的显示和编辑界面
  - [x] SubTask 1.3: 实现预设请求头选择功能
  - [x] SubTask 1.4: 实现删除和编辑切换功能
  - [x] SubTask 1.5: 添加键名重复验证

- [x] Task 2: 创建 HeadersEditor.vue 组件
  - [x] SubTask 2.1: 定义组件 Props（modelValue）和 Emits（update:modelValue）
  - [x] SubTask 2.2: 实现请求头列表管理（添加、删除、更新）
  - [x] SubTask 2.3: 实现JSON格式与数组格式的相互转换
  - [x] SubTask 2.4: 集成 HeaderItem 组件
  - [x] SubTask 2.5: 添加"添加请求头"按钮和下拉菜单

- [x] Task 3: 修改 NodeConfig.vue 集成请求头编辑器
  - [x] SubTask 3.1: 为HTTP请求节点添加请求头编辑器配置区域
  - [x] SubTask 3.2: 替换原有的JSON文本编辑器为新的可视化编辑器
  - [x] SubTask 3.3: 确保数据格式兼容性

- [x] Task 4: 功能测试验证
  - [x] SubTask 4.1: 测试预设请求头添加功能
  - [x] SubTask 4.2: 测试自定义请求头添加功能
  - [x] SubTask 4.3: 测试请求头编辑和删除功能
  - [x] SubTask 4.4: 测试数据保存和加载功能

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 4] depends on [Task 3]
