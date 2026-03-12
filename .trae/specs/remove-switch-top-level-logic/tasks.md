# Tasks

- [x] Task 1: 前端界面调整 - 移除顶层规则关系 UI
  - [x] SubTask 1.1: 移除 SwitchRuleEditor.vue 中的顶层规则关系选择器 UI（第 334-346 行）
  - [x] SubTask 1.2: 移除 props 中的 switchRulesLogic 参数和相关 emit 事件
  - [x] SubTask 1.3: 移除 computed 属性 rulesLogic 和 hasMultipleRules
  - [x] SubTask 1.4: 更新 NodeConfig.vue，移除 switchRulesLogic 双向绑定

- [x] Task 2: 前端状态管理清理
  - [x] SubTask 2.1: 更新 useNodeConfig.ts，移除 switchRulesLogic 状态管理
  - [x] SubTask 2.2: 确保其他引用 switchRulesLogic 的地方已清理

- [x] Task 3: 前端执行器逻辑更新
  - [x] SubTask 3.1: 更新 switchNode.ts 执行器，移除 switchRulesLogic 参数处理
  - [x] SubTask 3.2: 固定使用 OR 逻辑进行规则匹配

- [x] Task 4: 后端执行器逻辑更新
  - [x] SubTask 4.1: 更新 switch-node.executor.ts，移除 switchRulesLogic 参数处理
  - [x] SubTask 4.2: 移除 AND 逻辑相关的代码分支
  - [x] SubTask 4.3: 固定使用 OR 逻辑进行规则匹配

- [x] Task 5: 前端测试更新
  - [x] SubTask 5.1: 更新 SwitchNode.test.ts，移除 AND 逻辑相关测试用例
  - [x] SubTask 5.2: 更新混合规则测试用例，确保使用 OR 逻辑
  - [x] SubTask 5.3: 运行前端测试确保通过

- [x] Task 6: 后端测试更新
  - [x] SubTask 6.1: 更新 switch-node.executor.spec.ts，移除 AND 逻辑相关测试用例
  - [x] SubTask 6.2: 运行后端测试确保通过

- [x] Task 7: 集成测试验证
  - [x] SubTask 7.1: 运行端到端测试确保整体系统功能正常
  - [x] SubTask 7.2: 手动验证开关节点配置界面正常工作

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 5] depends on [Task 1, Task 2, Task 3]
- [Task 6] depends on [Task 4]
- [Task 7] depends on [Task 5, Task 6]
