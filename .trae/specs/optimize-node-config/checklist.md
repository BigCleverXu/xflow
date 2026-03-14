# Checklist

## 模块化组件拆分
- [x] ConfigSection.vue 组件创建完成，支持通用卡片样式
- [x] NodeConfigHeader.vue 组件创建完成，包含节点颜色、名称、类型、帮助提示
- [x] NodeConfigFooter.vue 组件创建完成，包含保存和取消按钮
- [x] NodeNameField.vue 组件创建完成，集成 FormField 实时校验
- [x] OutputConfigSection.vue 组件创建完成，包含数据类型选择和输出属性编辑
- [x] NodeConfigFields.vue 组件创建完成，支持动态字段渲染

## 表单校验优化
- [x] nodeSchema.ts 扩展完成，包含完整校验规则
- [x] useNodeValidation.ts 重构完成，集成 vee-validate
- [x] 节点名称字段实现实时校验
- [x] 必填字段实现实时校验
- [x] URL 字段实现格式校验
- [x] 数字字段实现范围校验
- [x] 错误信息正确显示在对应字段下方

## 主组件重构
- [x] NodeConfig.vue 引入所有子组件
- [x] 使用 Form 组件包裹表单
- [x] 条件渲染逻辑简化
- [x] Props 接口保持不变（node, lf, open, disabled）
- [x] Events 接口保持不变（close, update, save）

## 功能验证
- [x] 开始节点配置功能正常
- [x] 结束节点配置功能正常
- [x] 条件节点配置功能正常
- [x] 开关节点配置功能正常
- [x] HTTP 节点配置功能正常
- [x] 序列化节点配置功能正常
- [x] 延迟节点配置功能正常
- [x] 类型匹配警告功能正常
- [x] 节点帮助提示功能正常

## 代码质量
- [x] pnpm run lint 检查通过
- [x] pnpm run typecheck 检查通过
- [x] 代码结构清晰，职责单一
