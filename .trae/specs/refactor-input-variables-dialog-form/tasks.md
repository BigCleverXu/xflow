# Tasks

## 阶段一：创建 VariableField 组件

- [x] Task 1: 创建 VariableField 组件
  - [x] SubTask 1.1: 定义组件 Props（variable、modelValue、depth）
  - [x] SubTask 1.2: 使用 provideFormField 提供表单字段上下文
  - [x] SubTask 1.3: 实现 createFieldSchema 函数生成 Zod schema
  - [x] SubTask 1.4: 实现必填字段验证规则
  - [x] SubTask 1.5: 实现 JSON 格式验证规则（OBJECT/ARRAY 类型）
  - [x] SubTask 1.6: 实现数字类型验证规则
  - [x] SubTask 1.7: 根据数据类型渲染对应输入组件
  - [x] SubTask 1.8: 保留类型图标和类型标签显示
  - [x] SubTask 1.9: 保留必填标记显示
  - [x] SubTask 1.10: 支持子属性递归渲染

## 阶段二：重构 InputVariablesDialog 组件

- [x] Task 2: 重构 InputVariablesDialog.vue 主组件
  - [x] SubTask 2.1: 导入 VariableField 组件
  - [x] SubTask 2.2: 使用 VariableField 替代手动字段渲染
  - [x] SubTask 2.3: 保留展开/折叠子属性功能
  - [x] SubTask 2.4: 保留必填/已填计数显示
  - [x] SubTask 2.5: 保留表单提交和值转换逻辑

## 阶段三：验证和测试

- [x] Task 3: 运行代码质量检查
  - [x] SubTask 3.1: 运行 pnpm run typecheck 验证类型正确性
  - [x] SubTask 3.2: 运行 pnpm run lint 验证代码规范

- [x] Task 4: 手动功能验证
  - [x] SubTask 4.1: 验证必填字段验证正常工作
  - [x] SubTask 4.2: 验证 JSON 格式验证正常工作
  - [x] SubTask 4.3: 验证数字类型验证正常工作
  - [x] SubTask 4.4: 验证子属性展开/折叠功能正常
  - [x] SubTask 4.5: 验证表单提交和值转换正常
  - [x] SubTask 4.6: 验证取消和关闭功能正常
  - [x] SubTask 4.7: 验证必填/已填计数显示正确

# Task Dependencies
- Task 2 依赖 Task 1
- Task 3 和 Task 4 依赖 Task 2
