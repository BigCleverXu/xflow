# Tasks

- [x] Task 1: 创建 JsonEditorWithRef.vue 组件基础结构
  - [x] SubTask 1.1: 定义组件Props接口，包含lf、nodeId、modelValue等必要属性
  - [x] SubTask 1.2: 定义组件Emits接口，包含update:modelValue等事件
  - [x] SubTask 1.3: 创建组件基本模板结构，包含MonacoEditor和UpstreamNodeSelector

- [x] Task 2: 集成上游节点数据获取功能
  - [x] SubTask 2.1: 在组件中引入useUpstreamNodes composable
  - [x] SubTask 2.2: 传递lf和nodeId参数获取上游节点列表
  - [x] SubTask 2.3: 处理上游节点数据的响应式更新

- [x] Task 3: 实现工具栏引用按钮
  - [x] SubTask 3.1: 在EditorToolbar中添加引用按钮槽位或通过props传递
  - [x] SubTask 3.2: 选择合适的图标(如GitBranch或Link图标)
  - [x] SubTask 3.3: 实现按钮点击处理逻辑，控制UpstreamNodeSelector显示状态

- [x] Task 4: 实现节点路径选择与插入功能
  - [x] SubTask 4.1: 处理UpstreamNodeSelector的select事件
  - [x] SubTask 4.2: 根据选择结果生成正确的路径字符串格式
  - [x] SubTask 4.3: 获取编辑器当前光标位置
  - [x] SubTask 4.4: 在光标位置插入路径字符串
  - [x] SubTask 4.5: 关闭选择器并恢复编辑器焦点

- [x] Task 5: 添加交互优化
  - [x] SubTask 5.1: 添加按钮hover和active状态样式
  - [x] SubTask 5.2: 确保UpstreamNodeSelector的显示/隐藏动画流畅
  - [x] SubTask 5.3: 处理边界情况(无上游节点、编辑器未初始化等)

- [x] Task 6: 完善组件导出和类型定义
  - [x] SubTask 6.1: 在index.ts中导出新组件
  - [x] SubTask 6.2: 添加组件的TypeScript类型导出
  - [x] SubTask 6.3: 添加必要的代码注释

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 2, Task 3]
- [Task 5] depends on [Task 4]
- [Task 6] depends on [Task 5]
