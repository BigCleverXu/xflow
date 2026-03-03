# Checklist

- [x] PROTECTED_NODE_TYPES 只在 nodeTypes.ts 中定义
- [x] HIDDEN_NODE_TYPES 只在 nodeTypes.ts 中定义
- [x] getCategoryById 函数只在 nodeCategories.ts 中定义
- [x] nodeConstants.ts 不再包含 PROTECTED_NODE_TYPES 的重复定义
- [x] nodeConstants.ts 不再包含 HIDDEN_NODE_TYPES 的重复定义
- [x] nodeConstants.ts 不再包含 NODE_LABEL_MAP 的重复定义
- [x] nodeLibrary.ts 不再包含 getCategoryById 的重复定义
- [x] 所有使用 PROTECTED_NODE_TYPES 的位置都从 nodeTypes.ts 导入
- [x] 所有使用 HIDDEN_NODE_TYPES 的位置都从 nodeTypes.ts 导入
- [x] 所有使用 getCategoryById 的位置都从 nodeCategories.ts 导入
- [x] 应用程序运行正常，所有节点正确加载
- [x] 代码中没有 lint 错误
