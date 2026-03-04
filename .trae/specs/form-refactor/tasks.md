# Tasks

## Phase 1: 基础设施搭建

- [x] Task 1: 安装依赖并创建 Form 组件基础结构

  - [x] SubTask 1.1: 安装 zod 和 @vee-validate/zod 依赖
  - [x] SubTask 1.2: 创建 src/components/ui/form/index.ts 导出文件
  - [x] SubTask 1.3: 创建 Form.vue 根表单组件
  - [x] SubTask 1.4: 创建 FormField.vue 字段组件
  - [x] SubTask 1.5: 创建 FormItem.vue 容器组件
  - [x] SubTask 1.6: 创建 FormLabel.vue 标签组件
  - [x] SubTask 1.7: 创建 FormControl.vue 控制组件
  - [x] SubTask 1.8: 创建 FormMessage.vue 错误消息组件
  - [x] SubTask 1.9: 创建 FormDescription.vue 描述组件

- [x] Task 2: 创建 Zod schema 定义文件
  - [x] SubTask 2.1: 创建 src/schemas/nodeSchema.ts 节点配置验证 schema
  - [x] SubTask 2.2: 创建 src/schemas/variableSchema.ts 变量验证 schema
  - [x] SubTask 2.3: 创建 src/schemas/httpParamsSchema.ts HTTP 参数验证 schema
  - [x] SubTask 2.4: 创建 src/schemas/index.ts 统一导出

## Phase 2: 工具函数和 Composables 重构

- [x] Task 3: 创建表单相关的 composables
  - [x] SubTask 3.1: 创建 useZodForm.ts 封装 vee-validate + Zod 的表单处理
  - [x] SubTask 3.2: 创建 useFormField.ts 字段状态管理 hook
  - [x] SubTask 3.3: 重构 useNodeValidation.ts 使用 Zod schema

## Phase 3: 表单组件重构

- [x] Task 4: 重构 InputVariableItem 组件

  - [x] SubTask 4.1: 使用 FormField 包裹输入字段
  - [x] SubTask 4.2: 集成 Zod 验证 schema
  - [x] SubTask 4.3: 统一错误提示显示

- [x] Task 5: 重构 InputVariablesEditor 组件

  - [x] SubTask 5.1: 使用 Form 组件管理表单状态
  - [x] SubTask 5.2: 集成变量名唯一性验证

- [x] Task 6: 重构 OutputPropertiesEditor 组件

  - [x] SubTask 6.1: 使用 Form 组件管理表单状态
  - [x] SubTask 6.2: 集成属性名验证

- [x] Task 7: 重构 HeadersEditor 组件

  - [x] SubTask 7.1: 使用 FormField 包裹输入字段
  - [x] SubTask 7.2: 集成键名格式和唯一性验证

- [x] Task 8: 重构 BodyParamsEditor 组件

  - [x] SubTask 8.1: 使用 FormField 包裹输入字段
  - [x] SubTask 8.2: 集成参数验证

- [x] Task 9: 重构 AuthParamsEditor 组件

  - [x] SubTask 9.1: 使用 FormField 包裹输入字段
  - [x] SubTask 9.2: 集成鉴权参数验证

- [x] Task 10: 重构 ConditionRuleEditor 组件

  - [x] SubTask 10.1: 使用 Form 组件管理条件规则表单
  - [x] SubTask 10.2: 集成条件验证

- [x] Task 11: 重构 SwitchRuleEditor 组件

  - [x] SubTask 11.1: 使用 Form 组件管理开关规则表单
  - [x] SubTask 11.2: 集成规则验证

- [x] Task 12: 重构 ValueSourceSelector 组件
  - [x] SubTask 12.1: 使用 FormField 包裹选择器
  - [x] SubTask 12.2: 集成值来源验证

## Phase 4: 主配置表单重构

- [x] Task 13: 重构 NodeConfig 组件
  - [x] SubTask 13.1: 使用 Form 组件包裹整个配置表单
  - [x] SubTask 13.2: 重构节点名称字段使用 FormField
  - [x] SubTask 13.3: 重构动态配置字段使用 FormField
  - [x] SubTask 13.4: 统一表单提交和验证逻辑
  - [x] SubTask 13.5: 保持与现有系统的兼容性

## Phase 5: 测试和验证

- [ ] Task 14: 编写单元测试

  - [ ] SubTask 14.1: Form 组件单元测试
  - [ ] SubTask 14.2: Zod schema 验证测试
  - [ ] SubTask 14.3: 表单组件集成测试

- [ ] Task 15: 进行兼容性测试

  - [ ] SubTask 15.1: 测试所有节点类型的配置保存
  - [ ] SubTask 15.2: 测试表单验证在各种场景下的表现
  - [ ] SubTask 15.3: 测试与 LogicFlow 的交互兼容性

- [ ] Task 16: 进行性能测试
  - [ ] SubTask 16.1: 测试大型表单的渲染性能
  - [ ] SubTask 16.2: 测试验证性能
  - [ ] SubTask 16.3: 优化性能瓶颈

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 4-12] depend on [Task 3]
- [Task 13] depends on [Task 4-12]
- [Task 14-16] depend on [Task 13]
