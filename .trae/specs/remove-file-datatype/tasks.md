# Tasks

- [ ] Task 1: 从核心类型定义中移除FILE类型
  - [ ] SubTask 1.1: 编辑 `src/types/model/node.ts`，从DataType枚举中删除 `FILE = 'file'`

- [ ] Task 2: 从配置常量中移除file选项
  - [ ] SubTask 2.1: 编辑 `src/config/nodeConstants.ts`，从DATA_TYPE_OPTIONS数组中删除file选项

- [ ] Task 3: 从工具函数中移除file相关映射
  - [ ] SubTask 3.1: 编辑 `src/utils/typeUtils.ts`，从TYPE_LABELS中删除FILE映射
  - [ ] SubTask 3.2: 编辑 `src/utils/dataTypeHelpers.ts`，从所有映射（TYPE_LABELS, TYPE_LABELS_CN, TYPE_COLORS, TYPE_STYLES, TYPE_SELECT_OPTIONS）中删除FILE相关条目

- [ ] Task 4: 从组件中移除file相关处理
  - [ ] SubTask 4.1: 编辑 `src/components/ValueSourceSelector.vue`，从getTypeLabel和getTypeLabelClass函数中删除FILE映射
  - [ ] SubTask 4.2: 编辑 `src/components/InputVariablesDialog.vue`，从PLACEHOLDER_MAP和getTypeIcon函数中删除FILE映射，并删除模板中处理FILE类型的条件分支

- [ ] Task 5: 从节点视图中移除file颜色映射
  - [ ] SubTask 5.1: 编辑 `src/nodes/output/views.ts`，从DATA_TYPE_COLORS中删除file颜色
  - [ ] SubTask 5.2: 编辑 `src/nodes/base/BaseNodeViews.ts`，从DATA_TYPE_COLORS和dataTypeColors中删除file颜色

- [ ] Task 6: 验证更改
  - [ ] SubTask 6.1: 运行 `pnpm run lint` 确保代码风格正确
  - [ ] SubTask 6.2: 运行 `pnpm run test` 确保所有测试通过
  - [ ] SubTask 6.3: 运行 `pnpm run build` 确保构建成功

# Task Dependencies
- Task 2-5 依赖于 Task 1（核心类型定义必须先移除）
- Task 6 依赖于 Task 1-5（所有代码修改完成后才能验证）
