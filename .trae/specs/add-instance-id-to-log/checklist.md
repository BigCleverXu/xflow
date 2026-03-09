# Checklist

## 数据库迁移验证
- [x] 数据库迁移文件创建成功，命名符合项目规范
- [x] `instance_id` 字段成功添加到 `workflow_execution_log` 表
- [x] `instance_id` 字段索引创建成功
- [x] 迁移的 `down` 方法正确实现回滚逻辑

## 后端实体和DTO验证
- [x] `WorkflowExecutionLog` 实体包含 `instanceId` 属性
- [x] `CreateWorkflowExecutionLogDto` 包含 `instanceId` 属性
- [x] `BatchCreateLogDto` 包含 `instanceId` 属性
- [x] Swagger API 文档正确展示新增字段

## 后端服务层验证
- [x] `findByInstanceId` 方法正确实现分页查询
- [x] `createBatch` 方法正确填充 `instanceId`
- [x] 查询结果按 `logTime` 降序排列

## 后端控制器验证
- [x] `GET /workflow-execution-log/instance/:instanceId` 端点正常工作
- [x] 端点支持分页参数（page, limit）
- [x] 端点支持日志级别筛选参数
- [x] Swagger 文档正确描述新增端点

## 前端类型定义验证
- [x] `WorkflowExecutionLog` 类型包含 `instanceId` 字段
- [x] `CreateWorkflowExecutionLogDto` 类型包含 `instanceId` 字段

## 前端API验证
- [x] `getByInstanceId` 方法正确调用后端API
- [x] `getLogsByInstanceId` 方法正确调用后端API
- [x] API方法支持分页参数

## 前端Store验证
- [x] `fetchLogsByInstanceId` 方法正确获取日志数据
- [x] 分页状态正确管理
- [x] 日志数据正确存储到 Store

## 日志抽屉组件验证
- [x] `LogDrawer.vue` 正确接收 `instanceId` prop
- [x] `LogPanel.vue` 支持分页功能
- [x] 组件正确使用 `instanceId` 参数查询日志
- [x] 分页切换正常工作
- [x] 日志数据正确展示
