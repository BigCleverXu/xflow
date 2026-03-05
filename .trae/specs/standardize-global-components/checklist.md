# 组件标准化检查清单

## Button组件标准化
- [x] NodeConfig.vue中的所有button元素已替换为Button组件
- [x] OutputVariableItem.vue中的所有button元素已替换为Button组件
- [x] InputVariableItem.vue中的所有button元素已替换为Button组件
- [x] OutputPropertyItem.vue中的所有button元素已替换为Button组件
- [x] SwitchRuleEditor.vue中的所有button元素已替换为Button组件
- [x] InputVariablesDialog.vue中的所有button元素已替换为Button组件
- [x] UrlFieldSelector.vue中的所有button元素已替换为Button组件
- [x] UpstreamNodeSelector.vue中的所有button元素已替换为Button组件
- [x] ValueSourceSelector.vue中的所有button元素已替换为Button组件
- [x] ConditionRuleEditor.vue中的所有button元素已替换为Button组件
- [x] MonacoEditor.vue中的所有button元素已替换为Button组件
- [x] LogDrawer.vue中的所有button元素已替换为Button组件
- [x] HeadersEditor.vue中的所有button元素已替换为Button组件
- [x] InputNodeVariableItem.vue中的所有button元素已替换为Button组件

## 图标标准化
- [x] HeadersEditor.vue中的内联SVG已替换为lucide-vue-next图标
- [x] BaseNodeView.ts中的内联SVG已替换为lucide-vue-next图标或自定义组件
- [x] MonacoEditor.vue中的内联SVG已替换为lucide-vue-next图标

## 代码质量
- [x] 所有Button组件使用了适当的variant属性
- [x] 所有Button组件使用了适当的size属性
- [x] 所有图标使用了统一的尺寸规范（w-3/h-3、w-4/h-4、w-5/h-5）
- [x] 所有图标使用了统一的颜色规范
- [x] 所有组件导入方式正确（从@/components/ui/导入）

## 功能验证
- [x] 所有按钮的点击功能正常工作
- [x] 所有按钮的hover效果正常显示
- [x] 所有图标的显示正常
- [x] 响应式布局未受影响
- [x] 无TypeScript类型错误
- [x] 无ESLint警告

## 视觉一致性
- [x] 所有按钮的视觉风格一致
- [x] 所有图标的视觉风格一致
- [x] 整体UI视觉效果符合设计系统
