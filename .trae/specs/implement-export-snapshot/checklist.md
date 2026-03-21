# Checklist - 导出工作流图片功能实现

## useLogicFlow.ts 修改
- [x] Snapshot 插件已正确导入
- [x] Snapshot 插件已在 initLogicFlow 中注册

## useFlowActions.ts 修改
- [x] isExporting 状态已添加
- [x] handleExportSnapshot 方法已实现
- [x] handleExportSnapshot 包含节点数量检查
- [x] handleExportSnapshot 调用 Snapshot API
- [x] 错误处理正确实现
- [x] 状态提示正确设置

## FlowToolbar.vue 修改
- [x] Download 图标已导入
- [x] isExporting prop 已添加
- [x] export-snapshot emit 已添加
- [x] 导出图片按钮已添加
- [x] 按钮样式与其他工具栏按钮一致
- [x] 禁用状态正确处理

## FlowEditor.vue 修改
- [x] handleExportSnapshot 已从 useFlowActions 获取
- [x] isExporting 已从 useFlowActions 获取
- [x] FlowToolbar 正确传递 isExporting prop
- [x] export-snapshot 事件正确绑定

## 代码质量
- [x] TypeScript 类型检查通过
- [x] ESLint 检查通过
- [x] 按钮禁用状态在导出中正确显示