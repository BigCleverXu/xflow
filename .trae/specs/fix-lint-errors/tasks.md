# Tasks

- [x] Task 1: 修复 e2e/fixtures/index.ts 中的 lint 错误
  - [x] 删除未使用的 Page 导入
  - [x] 修复空对象类型 `{}` 为 `object`

- [x] Task 2: 修复 src/components/AuthParamsEditor.vue 中的 lint 错误
  - [x] 删除未使用的 updateLocation 变量

- [x] Task 3: 修复 src/components/BodyParamsEditor.vue 中的 lint 错误
  - [x] 删除未使用的 ContentTypeOption 导入

- [x] Task 4: 修复 src/components/ExecutionInfoDialog.vue 中的 lint 错误
  - [x] 删除未使用的 error 参数

- [x] Task 5: 修复 src/components/FlowEditor.vue 中的 lint 错误
  - [x] 删除未使用的 handleSave 变量
  - [x] 删除未使用的 handleLoad 变量

- [x] Task 6: 修复 src/components/FlowNodeLibraryPanel.vue 中的 lint 错误
  - [x] 删除未使用的 props 变量

- [x] Task 7: 修复 src/components/FlowToolbar.vue 中的 lint 错误
  - [x] 添加缺失的 ref 导入
  - [x] 添加缺失的 computed 导入

- [x] Task 8: 修复 src/components/HeadersEditor.vue 中的 lint 错误
  - [x] 删除未使用的 lfRef 变量
  - [x] 删除未使用的 nodeIdRef 变量

- [x] Task 9: 修复 src/components/InputVariablesDialog.vue 中的 lint 错误
  - [x] 删除未使用的 FileCode 导入
  - [x] 修复空块语句

- [x] Task 10: 修复 src/components/LogDetailDialog.vue 中的 lint 错误
  - [x] 删除未使用的 error 参数

- [x] Task 11: 修复 src/components/LogPanel.vue 中的 lint 错误
  - [x] 删除未使用的 formatTimestamp 变量

- [x] Task 12: 修复 src/components/NodeConfig.vue 中的 lint 错误
  - [x] 删除未使用的 selectedInputSource 变量
  - [x] 删除未使用的 previousNodes 变量

- [x] Task 13: 修复 src/components/OutputVariableItem.vue 中的 lint 错误
  - [x] 删除未使用的 getTypeLabel 函数
  - [x] 删除未使用的 getTypeColor 函数

- [x] Task 14: 修复 src/components/SwitchRuleEditor.vue 中的 lint 错误
  - [x] 删除未使用的 getTypeLabel 导入
  - [x] 删除未使用的 getTypeColor 导入
  - [x] 删除未使用的 createRule 变量
  - [x] 删除未使用的 createConditionGroup 变量
  - [x] 删除模板中未使用的 ruleIndex 变量

- [x] Task 15: 修复 src/components/UrlFieldSelector.vue 中的 lint 错误
  - [x] 删除未使用的 FileInput 导入
  - [x] 删除未使用的 cn 导入
  - [x] 删除未使用的 UpstreamNode 导入

- [x] Task 16: 修复 src/components/ValueSourceSelector.vue 中的 lint 错误
  - [x] 删除未使用的 UpstreamNode 导入

- [x] Task 17: 修复 src/components/ui/form/Form.vue 中的 lint 错误
  - [x] 删除未使用的 resetForm 参数

- [x] Task 18: 修复 src/components/ui/form/context.ts 中的 lint 错误
  - [x] 删除未使用的 useField 导入
  - [x] 删除未使用的 computed 导入
  - [x] 删除未使用的 toRef 导入

- [x] Task 19: 修复 src/components/ui/monaco-editor/MonacoEditor.vue 中的 lint 错误
  - [x] 删除未使用的 setTheme 变量

- [x] Task 20: 修复 src/components/ui/monaco-editor/languages.ts 中的 lint 错误
  - [x] 修复不必要的转义字符 \/

- [x] Task 21: 修复 src/composables/useFlowExecutor.ts 中的 lint 错误
  - [x] 删除未使用的 outgoingEdges 变量

- [x] Task 22: 修复 src/composables/useNodeValidation.ts 中的 lint 错误
  - [x] 删除未使用的 validateField 变量

- [x] Task 23: 修复 src/config/nodeLibrary.ts 中的 lint 错误
  - [x] 删除未使用的 NodeCategoryConfig 导入

- [x] Task 24: 修复 src/nodes/base/BaseHtmlNodeModel.ts 中的 lint 错误
  - [x] 删除未使用的 anchorInfo 参数（两处）

- [x] Task 25: 修复 src/nodes/flow/index.ts 中的 lint 错误
  - [x] 删除未使用的 h 导入

- [x] Task 26: 修复 src/stores/log.ts 中的 lint 错误
  - [x] 删除未使用的 LogEntryDetails 导入
  - [x] 删除未使用的 toDate 导入
  - [x] 删除未使用的 toMillis 导入
  - [x] 删除未使用的 subtract 导入

- [x] Task 27: 修复 src/views/ExecutionList.vue 中的 lint 错误
  - [x] 删除未使用的 isAfter 导入

- [x] Task 28: 修复 src/views/WorkflowEditor.vue 中的 lint 错误
  - [x] 删除未使用的 currentExecutionId 变量
  - [x] 删除未使用的 backendProgress 变量
  - [x] 删除未使用的 error 参数（5处）

- [x] Task 29: 修复 src/views/WorkflowList.vue 中的 lint 错误
  - [x] 删除未使用的 workflowVersionApi 导入
  - [x] 删除未使用的 workflowSnapshotApi 导入
  - [x] 删除未使用的 AlertDialogTrigger 导入
  - [x] 删除未使用的 error 参数（3处）

- [x] Task 30: 修复 tests 目录下的 lint 错误
  - [x] 修复 tests/components/UpstreamNodeSelector.test.ts - 删除未使用的 ref 导入
  - [x] 修复 tests/composables/useUpstreamNodes.dynamic.test.ts - 删除未使用的 vi 导入和 flowStore 变量
  - [x] 修复 tests/composables/useZodForm.test.ts - 删除未使用的 onInvalidSubmit 参数
  - [x] 修复 tests/nodes/BaseNodeModel.test.ts - 删除未使用的 TestNodeModel 导入
  - [x] 修复 tests/nodes/ConditionBranchSelection.test.ts - 删除未使用的 beforeEach 和 ref 导入
  - [x] 修复 tests/nodes/LogicNodes.test.ts - 删除未使用的 DataType 导入
  - [x] 修复 tests/nodes/PortManagement.test.ts - 删除未使用的 portId 和 port3 变量
  - [x] 修复 tests/setup.ts - 修复不安全的 Function 类型（4处）
  - [x] 修复 tests/stores/log.test.ts - 删除未使用的 date 和 fmt 参数

- [x] Task 31: 运行 pnpm lint 验证所有错误已修复

# Task Dependencies
- Task 31 依赖于 Task 1-30 全部完成
