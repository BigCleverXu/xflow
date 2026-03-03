# Tasks

- [x] Task 1: 分析并记录所有配置重复情况

  - [x] SubTask 1.1: 搜索所有使用 PROTECTED_NODE_TYPES 的位置
  - [x] SubTask 1.2: 搜索所有使用 HIDDEN_NODE_TYPES 的位置
  - [x] SubTask 1.3: 搜索所有使用 getCategoryById 的位置
  - [x] SubTask 1.4: 搜索所有使用 NODE_TYPE_LABELS / NODE_LABEL_MAP 的位置

- [x] Task 2: 统一导出节点类型配置

  - [x] SubTask 2.1: 确保 nodeTypes.ts 包含所有节点类型标签定义
  - [x] SubTask 2.2: 更新 nodeLibrary.ts 从 nodeTypes.ts 导出 NODE_TYPE_LABELS

- [x] Task 3: 重构 nodeConstants.ts

  - [x] SubTask 3.1: 移除 nodeConstants.ts 中的 PROTECTED_NODE_TYPES 定义
  - [x] SubTask 3.2: 移除 nodeConstants.ts 中的 HIDDEN_NODE_TYPES 定义
  - [x] SubTask 3.3: 移除 nodeConstants.ts 中的 NODE_LABEL_MAP 定义
  - [x] SubTask 3.4: 从 nodeTypes.ts 导入需要的配置项并重新导出

- [x] Task 4: 重构 nodeLibrary.ts

  - [x] SubTask 4.1: 移除 nodeLibrary.ts 中重复的 getCategoryById 函数
  - [x] SubTask 4.2: 从 nodeCategories.ts 导入 getCategoryById

- [x] Task 5: 更新所有导入位置

  - [x] SubTask 5.1: 更新从 nodeConstants.ts 导入 PROTECTED_NODE_TYPES 的文件
  - [x] SubTask 5.2: 更新从 nodeConstants.ts 导入 HIDDEN_NODE_TYPES 的文件
  - [x] SubTask 5.3: 验证所有配置的导入路径正确

- [x] Task 6: 验证配置系统正确性

  - [x] SubTask 6.1: 运行应用程序验证配置加载正常
  - [x] SubTask 6.2: 验证所有节点类型正确注册

# Task Dependencies

- Task 1 必须在 Task 2、3、4 之前完成（分析阶段）
- Task 2 和 Task 3 可以并行执行
- Task 4 依赖于 Task 2 的完成
- Task 5 依赖于 Task 2、3、4 的完成
- Task 6 依赖于 Task 5 的完成
