# Checklist

## 后端实现

- [x] `workflow-version.service.ts` 中 `findPublished` 方法正确实现，返回最新发布的版本
- [x] `workflow-version.controller.ts` 中 `GET /workflow-version/workflow/:workflowId/published` 接口正确暴露
- [ ] 后端单元测试通过，验证已发布版本获取逻辑正确

## 前端 API 集成

- [x] `workflow-version.ts` 中 `getPublished` 方法正确调用后端 API

## 编辑权限控制

- [x] `isReadOnly` 计算属性基于 `currentVersion.status` 判断，而非 `workflow.status`
- [x] 选择已发布版本时，编辑区域正确禁用（保存按钮、节点编辑、拖拽功能等）
- [x] 选择草稿版本时，编辑区域正确启用
- [x] 提示信息文案清晰，告知用户当前版本的编辑权限状态

## 初始化加载逻辑

- [x] 工作流编辑器打开时优先加载已发布版本
- [x] 无已发布版本时正确回退到加载最新版本
- [x] 版本选择下拉菜单显示正确的初始版本号

## 用户体验

- [x] 版本切换时编辑权限状态平滑过渡
- [x] 禁用状态的视觉反馈清晰（按钮 disabled 样式、编辑区域置灰等）
- [x] 所有交互变更符合现有 UI 设计规范
