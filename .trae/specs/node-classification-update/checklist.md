# Checklist

- [x] nodeCategories.ts 分类配置已更新，包含 start、end、http、flow 四个分类
- [x] nodeTypes.ts 节点类型映射已更新，类型名称使用 -node 后缀
- [x] nodeConstants.ts 节点常量已更新，键名与新类型对应
- [x] nodeConfigSchemas.ts 配置schema已更新
- [x] nodeUsageGuides.ts 使用指南已更新
- [x] src/nodes/http/ 目录结构正确，HttpNodeModel 和 HttpNodeView 类名正确
- [x] src/nodes/flow/ 目录结构正确，所有类名已重命名
- [x] nodeLibrary.ts 导入路径和类型映射已更新
- [x] executors 节点执行器已更新，类型名称已同步
- [x] 所有引用 useFlowExecutor.ts、useUpstreamNodes.ts、useNodeConfig.ts 中的节点类型已更新
- [x] pnpm run lint 通过，无代码规范问题
- [x] pnpm run build 构建成功，无编译错误
- [x] pnpm run test 测试通过，功能正常
