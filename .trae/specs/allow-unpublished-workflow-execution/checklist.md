# Checklist

- [x] CreateWorkflowExecutionDto 包含 skipPublishCheck 可选字段

- [x] WorkflowExecution 实体包含 skipPublishCheck 字段

- [x] WorkflowExecutionService.create 方法正确保存 skipPublishCheck 标志

- [x] WorkflowExecutionService.start 方法根据 skipPublishCheck 决定是否验证发布状态
  - skipPublishCheck 为 true 时跳过发布验证
  - skipPublishCheck 为 false 或未设置时验证版本是否已发布

- [x] 前端调用时正确传递 skipPublishCheck: true

- [x] 单元测试覆盖所有场景
  - 前端触发执行未发布版本成功
  - 接口调用执行未发布版本失败
  - 接口调用执行已发布版本成功

- [x] 所有测试通过
  - 单元测试全部通过
  - 无测试覆盖遗漏

- [x] 代码质量检查通过
  - Lint 检查无错误
  - 代码符合项目规范
