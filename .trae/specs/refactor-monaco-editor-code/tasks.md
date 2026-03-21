# Tasks

- [x] Task 1: 统一 SupportedLanguage 类型定义
  - [x] SubTask 1.1: 更新 types.ts，添加完整类型定义并导出
  - [x] SubTask 1.2: 更新 completions.ts，从 types.ts 导入 SupportedLanguage
  - [x] SubTask 1.3: 更新 editor-config.ts，从 types.ts 导入 SupportedLanguage
  - [x] SubTask 1.4: 更新 languages.ts，从 types.ts 导入 SupportedLanguage

- [x] Task 2: 统一 EditorThemeName 类型定义
  - [x] SubTask 2.1: 更新 themes.ts，从 types.ts 导入 EditorThemeName

- [x] Task 3: 简化 EditorToolbar.vue
  - [x] SubTask 3.1: 移除 handleFormat 包装函数，模板直接 emit
  - [x] SubTask 3.2: 移除 handleUndo 包装函数
  - [x] SubTask 3.3: 移除 handleRedo 包装函数
  - [x] SubTask 3.4: 移除 handleToggleMaximize 包装函数

- [x] Task 4: 清理 index.ts 导出
  - [x] SubTask 4.1: 移除不必要的导出（CompletionItemKind, InsertTextRule 等）
  - [x] SubTask 4.2: 保留必要的公共 API 导出

- [x] Task 5: 验证重构
  - [x] SubTask 5.1: 运行 pnpm run typecheck 确保类型正确
  - [x] SubTask 5.2: 运行 pnpm run lint 确保代码风格一致
  - [x] SubTask 5.3: 检查所有导入引用是否正确

# Task Dependencies
- Task 1 和 Task 2 可以并行执行
- Task 3 依赖 Task 1 和 Task 2 的完成
- Task 4 依赖 Task 1、Task 2、Task 3 的完成
- Task 5 依赖所有其他任务的完成
