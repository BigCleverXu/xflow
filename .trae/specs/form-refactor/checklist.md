# 表单组件重构检查清单

## 基础设施

- [x] Zod 依赖已正确安装并可在项目中使用
- [x] Form 组件库已创建并包含所有必需组件（Form, FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription）
- [x] Form 组件正确集成 vee-validate 进行状态管理
- [x] Form 组件支持 Zod schema 验证

## Zod Schema 定义

- [x] 节点配置 schema 正确定义验证规则
- [x] 变量 schema 正确验证名称格式和唯一性
- [x] HTTP 参数 schema 正确验证键名和值
- [x] 所有 schema 导出正确

## Composables 重构

- [x] useZodForm 正确封装表单处理逻辑
- [x] useFormField 正确提供字段状态
- [x] useNodeValidation 已迁移到使用 Zod schema

## 组件重构

- [x] InputVariableItem 使用 FormField 并正确显示验证错误
- [x] InputVariablesEditor 正确管理表单状态和唯一性验证
- [x] OutputPropertiesEditor 使用 Form 组件管理状态
- [x] HeadersEditor 使用 FormField 并验证键名
- [x] BodyParamsEditor 使用 FormField 并验证参数
- [x] AuthParamsEditor 使用 FormField 并验证鉴权参数
- [x] ConditionRuleEditor 使用 Form 组件管理条件规则
- [x] SwitchRuleEditor 使用 Form 组件管理开关规则
- [x] ValueSourceSelector 使用 FormField 并验证值来源
- [x] NodeConfig 主配置表单使用 Form 组件统一管理

## 功能验证

- [ ] 所有节点类型的配置可以正常保存
- [ ] 表单验证错误正确显示在对应字段下方
- [ ] 必填字段验证正常工作
- [ ] 变量名格式验证正常工作
- [ ] 变量名唯一性验证正常工作
- [ ] HTTP 参数键名验证正常工作
- [ ] 表单提交时正确执行完整验证
- [ ] 表单重置功能正常工作

## 兼容性验证

- [ ] 与 LogicFlow 节点配置交互正常
- [ ] 与现有数据模型兼容
- [ ] 表单状态在节点切换时正确重置
- [ ] 现有功能无回归

## 性能验证

- [ ] 大型表单渲染性能可接受
- [ ] 验证执行无明显延迟
- [ ] 无内存泄漏

## 代码质量

- [x] 代码符合项目风格规范
- [x] 无 TypeScript 类型错误
- [x] 无 ESLint 警告
- [ ] 单元测试覆盖核心功能
