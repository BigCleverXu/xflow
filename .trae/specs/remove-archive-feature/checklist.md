# 移除归档功能检查清单

## 后端修改
- [x] workflow.entity.ts 中 WorkflowStatus 枚举已移除 ARCHIVED
- [x] workflow.controller.ts 中 archive 端点已移除
- [x] workflow.service.ts 中 archive 方法已移除

## 前端类型定义
- [x] src/types/api.ts 中 WorkflowStatus 已移除 'archived'
- [x] src/types/api/index.ts 中 WorkflowStatus 已移除 'archived'

## 前端API层
- [x] src/api/workflow.ts 中 archive 方法已移除

## 前端UI组件
- [x] WorkflowList.vue 中"已归档"筛选选项已移除
- [x] WorkflowList.vue 中归档按钮已移除
- [x] WorkflowList.vue 中 handleArchive 函数已移除
- [x] WorkflowList.vue 中 getStatusBadgeVariant 函数已更新
- [x] WorkflowList.vue 中 getStatusText 函数已更新
- [x] WorkflowEditor.vue 中归档状态显示已移除

## 单元测试
- [x] workflow.service.spec.ts 中 archive 相关测试用例已移除

## API文档
- [x] backend/docs/API.md 中归档接口文档已移除
- [x] backend/docs/API.md 中 archived 状态描述已移除

## 功能验证
- [x] 前端项目可以正常启动
- [x] 后端项目可以正常启动
- [x] 工作流列表页面正常显示
- [x] 状态筛选仅显示"全部状态"、"草稿"、"已发布"
- [x] 草稿状态工作流显示"编辑"和"发布"按钮
- [x] 已发布状态工作流显示"编辑"按钮
- [x] 发布功能正常工作
