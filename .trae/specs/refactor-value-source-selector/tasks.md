# Tasks

## Task 1: 重构 ValueSourceSelector 组件 Props

- [x] SubTask 1.1: 定义 `ValueSourceMode` 类型枚举 (`simple` | `node` | `rich`)
- [x] SubTask 1.2: 移除冗余 Props (`enableTemplate`, `useNodeInput`)
- [x] SubTask 1.3: 添加 `mode` Props 并设置默认值
- [x] SubTask 1.4: 更新 Props 文档注释

## Task 2: 重构计算属性

- [x] SubTask 2.1: 移除碎片化计算属性 (`isBooleanType`, `isNumberType`, `shouldShowBooleanSelect`, `shouldShowNumberInput`)
- [x] SubTask 2.2: 创建新的模式相关计算属性 (`isFixedValue`, `showBooleanSelect`, `showNumberInput`, `showTextInput`, `showNodeSelector`)
- [x] SubTask 2.3: 添加 `inputComponent` 和 `inputProps` 计算属性（注：由于模板条件复杂度，未实现动态组件切换）

## Task 3: 重构模板结构

- [x] SubTask 3.1: 简化模板，使用计算属性替代复杂的 v-if 条件
- [x] SubTask 3.2: 提取重复的 Input 属性绑定
- [x] SubTask 3.3: 确保三种模式的 UI 渲染正确

## Task 4: 更新父组件引用

- [x] SubTask 4.1: 查找所有使用 ValueSourceSelector 的父组件
- [x] SubTask 4.2: 更新父组件的 props 传递（所有现有使用都是默认模式，无需额外更新）
- [x] SubTask 4.3: 验证更新后功能正常

## Task 5: 验证和测试

- [x] SubTask 5.1: 运行 `pnpm run typecheck` 验证类型正确性
- [x] SubTask 5.2: 运行 `pnpm run lint` 验证代码规范
- [x] SubTask 5.3: 运行 `pnpm run test` 验证功能正确性

# Task Dependencies

- Task 3 依赖 Task 1 和 Task 2
- Task 4 依赖 Task 3
- Task 5 依赖 Task 4
