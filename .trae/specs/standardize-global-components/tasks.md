# Tasks

- [x] Task 1: 替换NodeConfig.vue中的原生button元素
  - [x] SubTask 1.1: 替换帮助按钮为Button组件（使用variant="ghost" size="icon-sm"）
  - [x] SubTask 1.2: 替换关闭按钮为Button组件（使用variant="ghost" size="icon"）

- [x] Task 2: 替换HeadersEditor.vue中的内联SVG图标
  - [x] SubTask 2.1: 导入ChevronDown图标从lucide-vue-next
  - [x] SubTask 2.2: 替换下拉箭头的内联SVG为ChevronDown组件

- [x] Task 3: 替换OutputVariableItem.vue中的原生button元素
  - [x] SubTask 3.1: 替换折叠按钮为Button组件
  - [x] SubTask 3.2: 替换添加子属性按钮为Button组件
  - [x] SubTask 3.3: 替换删除按钮为Button组件
  - [x] SubTask 3.4: 替换取消链接按钮为Button组件

- [x] Task 4: 替换InputVariableItem.vue中的原生button元素
  - [x] SubTask 4.1: 替换必填切换按钮为Button组件
  - [x] SubTask 4.2: 替换添加子属性按钮为Button组件
  - [x] SubTask 4.3: 替换删除按钮为Button组件

- [x] Task 5: 替换OutputPropertyItem.vue中的原生button元素
  - [x] SubTask 5.1: 替换必填切换按钮为Button组件

- [x] Task 6: 替换SwitchRuleEditor.vue中的原生button元素
  - [x] SubTask 6.1: 替换条件操作按钮为Button组件
  - [x] SubTask 6.2: 替换添加规则按钮为Button组件

- [x] Task 7: 替换InputVariablesDialog.vue中的原生button元素
  - [x] SubTask 7.1: 替换关闭按钮为Button组件
  - [x] SubTask 7.2: 替换展开/折叠按钮为Button组件

- [x] Task 8: 替换UrlFieldSelector.vue中的原生button元素
  - [x] SubTask 8.1: 替换下拉触发按钮为Button组件
  - [x] SubTask 8.2: 替换移除引用按钮为Button组件

- [x] Task 9: 替换UpstreamNodeSelector.vue中的原生button元素
  - [x] SubTask 9.1: 替换节点选择按钮为Button组件

- [x] Task 10: 替换ValueSourceSelector.vue中的原生button元素
  - [x] SubTask 10.1: 替换值来源选择按钮为Button组件
  - [x] SubTask 10.2: 替换取消链接按钮为Button组件
  - [x] SubTask 10.3: 替换展开子属性按钮为Button组件

- [x] Task 11: 替换ConditionRuleEditor.vue中的原生button元素
  - [x] SubTask 11.1: 替换条件操作按钮为Button组件
  - [x] SubTask 11.2: 替换展开子属性按钮为Button组件

- [x] Task 12: 替换MonacoEditor.vue中的原生button元素和SVG图标
  - [x] SubTask 12.1: 替换重试按钮为Button组件
  - [x] SubTask 12.2: 替换关闭提示面板按钮为Button组件
  - [x] SubTask 12.3: 替换加载图标SVG为Loader2组件
  - [x] SubTask 12.4: 替换警告图标SVG为AlertCircle组件

- [x] Task 13: 替换LogDrawer.vue中的原生button元素
  - [x] SubTask 13.1: 替换关闭按钮为Button组件

- [x] Task 14: 替换BaseNodeView.ts中的内联SVG图标
  - [x] SubTask 14.1: 分析内联SVG的用途
  - [x] SubTask 14.2: 找到对应的lucide图标或创建自定义图标组件
  - [x] SubTask 14.3: 替换内联SVG为图标组件

- [x] Task 15: 验证所有更改
  - [x] SubTask 15.1: 运行lint检查确保无类型错误
  - [x] SubTask 15.2: 启动开发服务器验证视觉效果
  - [x] SubTask 15.3: 测试所有交互功能正常工作
  - [x] SubTask 15.4: 验证响应式布局不受影响

# Task Dependencies

- [Task 15] depends on [Task 1-14]
- Tasks 1-14 can be executed in parallel as they are independent
