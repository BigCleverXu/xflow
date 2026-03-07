# Checklist

## 后端实现

- [x] Workflow 实体新增 instanceId 字段
- [x] 数据库迁移脚本已创建并执行
- [x] 创建工作流时自动生成 instanceId
- [x] POST /workflow/instance/:instanceId/execute 接口已实现
- [x] GET /workflow/instance/:instanceId/execution-info 接口已实现
- [x] findByInstanceId 方法已实现
- [x] 复制工作流时生成新的 instanceId

## 前端实现

- [x] executeByInstanceId API 方法已实现
- [x] getExecutionInfoByInstanceId API 方法已实现
- [x] TypeScript 类型定义已更新
- [x] WorkflowList.vue 使用 instanceId 展示请求地址
- [x] ExecutionInfoDialog.vue 使用 instanceId 构建请求地址

## 集成测试

- [x] 创建工作流时 instanceId 正确生成
- [x] 执行接口使用 instanceId 正常工作
- [x] 执行信息接口使用 instanceId 正常工作
- [x] 版本升级时 instanceId 保持不变
- [x] 复制工作流时生成新的 instanceId
