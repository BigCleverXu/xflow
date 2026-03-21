# Tasks

- [x] Task 1: 修改 VariableItemBase.vue，添加上游节点选择功能
  - [x] SubTask 1.1: 添加 lf, nodeId, upstreamNodes props
  - [x] SubTask 1.2: 添加 shouldDisableValueSource computed
  - [x] SubTask 1.3: 添加 upstreamNodesList computed
  - [x] SubTask 1.4: 添加 UpstreamNodeSelector 组件到子节点渲染
  - [x] SubTask 1.5: 添加 handleSelect, clearValueSource 等处理函数
  - [x] SubTask 1.6: 添加 valueSourceDisplay, hasValueSource computeds
  - [x] SubTask 1.7: 添加切换固定值/节点属性的 toggleValueType 函数
  - [x] SubTask 1.8: 添加相关导入和依赖

- [x] Task 2: 修改 VariableItemWithSource.vue，传递上游节点相关 props
  - [x] SubTask 2.1: 修改模板中 VariableItemBase 的调用，传递 lf, nodeId, upstreamNodesList

- [x] Task 3: 修改 OutputVariablesEditor.vue，传递上游节点相关 props
  - [x] SubTask 3.1: 修改模板中 VariableItemWithSource 的调用，传递 lf, nodeId

- [x] Task 4: 运行 lint 和 typecheck 验证代码正确性
