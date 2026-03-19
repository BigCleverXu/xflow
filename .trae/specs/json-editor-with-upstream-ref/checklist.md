# Checklist

## 组件基础功能
- [x] JsonEditorWithRef.vue 组件已创建，包含完整的Props和Emits类型定义
- [x] 组件正确组合了 MonacoEditor 和 UpstreamNodeSelector 两个子组件
- [x] 组件能够接收并正确处理 lf 和 nodeId 参数

## 上游节点数据获取
- [x] useUpstreamNodes composable 正确集成到组件中
- [x] 上游节点列表能够正确显示
- [x] 节点属性层级结构能够正确展开

## 工具栏引用按钮
- [x] 工具栏中已添加引用按钮，图标选择合适
- [x] 按钮样式与现有工具栏按钮一致
- [x] 按钮点击能够触发 UpstreamNodeSelector 的显示

## 节点路径插入
- [x] 选择节点后能够生成正确格式的路径字符串 ({{nodeId}})
- [x] 选择属性后能够生成正确格式的路径字符串 ({{nodeId.propertyPath}})
- [x] 路径能够准确插入到编辑器当前光标位置
- [x] 插入后编辑器能够保持焦点

## 交互体验
- [x] 按钮有正确的 hover 和 active 状态反馈
- [x] UpstreamNodeSelector 显示/隐藏动画流畅
- [x] 无上游节点时显示正确的提示信息
- [x] 选择完成后选择器自动关闭

## 代码规范
- [x] 代码遵循项目命名规范 (camelCase/PascalCase)
- [x] 关键逻辑有必要的注释说明
- [x] 组件已在 index.ts 中正确导出
- [x] 无 TypeScript 类型错误
- [x] 通过 lint 检查
