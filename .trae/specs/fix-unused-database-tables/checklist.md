# Checklist

## workflow_execution 表使用状态确认
- [x] workflow.service.ts 的 execute 方法正确创建和更新 workflow_execution 记录
- [x] workflow-execution 模块提供完整的 CRUD 服务
- [x] workflow-execution 模块已在 app.module.ts 中正确导入
- [x] 确认无需对 workflow_execution 表进行任何修改

## workflow_node 表删除验证
- [x] app.module.ts 中已移除 WorkflowNodeModule 导入
- [x] workflow-node 目录已完全删除
- [x] 数据库迁移脚本已创建，可删除 workflow_node 表
- [x] 迁移脚本的 down 方法可正确回滚

## workflow_status_history 表使用验证
- [x] WorkflowModule 已导入 WorkflowStatusHistoryModule
- [x] WorkflowVersionModule 已导入 WorkflowStatusHistoryModule
- [x] workflow.service.ts 的 publish 方法记录状态历史
- [x] workflow-version.service.ts 的 publishVersion 方法记录状态历史
- [x] 状态历史 API 可正常查询记录

## 测试验证
- [x] workflow.service.spec.ts 测试通过
- [x] workflow-version.service.spec.ts 测试通过
- [x] 所有单元测试通过
- [x] 构建成功无错误
- [x] Lint 检查无错误
