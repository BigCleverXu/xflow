# 为所有业务接口添加 @OperateLog 注解

## 问题分析
检查发现所有业务控制器方法都没有添加 `@OperateLog` 注解，导致没有操作日志记录。

## 需要添加注解的控制器（共6个）

### 1. workflow.controller.ts
| 方法 | 路径 | 描述 | 模块 |
|------|------|------|------|
| @Post() | / | 创建工作流 | 工作流管理 |
| @Get() | / | 查询工作流列表 | 工作流管理 |
| @Get(':id') | /:id | 获取工作流详情 | 工作流管理 |
| @Patch(':id') | /:id | 更新工作流 | 工作流管理 |
| @Delete(':id') | /:id | 删除工作流 | 工作流管理 |
| @Post(':id/publish') | /:id/publish | 发布工作流 | 工作流管理 |
| @Post('instance/:instanceId/execute') | /instance/:instanceId/execute | 执行工作流 | 工作流执行 |
| @Get('instance/:instanceId/execution-info') | /instance/:instanceId/execution-info | 获取执行信息 | 工作流执行 |

### 2. workflow-execution.controller.ts
| 方法 | 路径 | 描述 | 模块 |
|------|------|------|------|
| @Post() | / | 创建执行记录 | 工作流执行 |
| @Get() | / | 查询执行列表 | 工作流执行 |
| @Get(':id') | /:id | 获取执行详情 | 工作流执行 |
| @Get(':id/progress') | /:id/progress | 获取执行进度 | 工作流执行 |
| @Get(':id/logs') | /:id/logs | 获取执行日志 | 工作流执行 |
| @Get('workflow/:workflowId') | /workflow/:workflowId | 按工作流查询执行 | 工作流执行 |
| @Patch(':id/status') | /:id/status | 更新执行状态 | 工作流执行 |
| @Post(':id/start') | /:id/start | 开始执行 | 工作流执行 |
| @Post(':id/complete') | /:id/complete | 完成执行 | 工作流执行 |
| @Post(':id/fail') | /:id/fail | 执行失败 | 工作流执行 |
| @Post(':id/cancel') | /:id/cancel | 取消执行 | 工作流执行 |

### 3. workflow-execution-log.controller.ts
| 方法 | 路径 | 描述 | 模块 |
|------|------|------|------|
| @Post() | / | 创建日志 | 日志管理 |
| @Post('batch') | /batch | 批量创建日志 | 日志管理 |
| @Get('execution/:executionId') | /execution/:executionId | 查询执行日志 | 日志管理 |
| @Get('execution/:executionId/all') | /execution/:executionId/all | 查询所有执行日志 | 日志管理 |
| @Get('instance/:instanceId') | /instance/:instanceId | 按实例查询日志 | 日志管理 |

### 4. workflow-snapshot.controller.ts
| 方法 | 路径 | 描述 | 模块 |
|------|------|------|------|
| @Post() | / | 创建快照 | 版本快照 |
| @Post('draft/:workflowId') | /draft/:workflowId | 创建草稿快照 | 版本快照 |
| @Get('draft/:workflowId') | /draft/:workflowId | 获取草稿快照 | 版本快照 |
| @Get('version/:versionId') | /version/:versionId | 按版本获取快照 | 版本快照 |
| @Get('workflow/:workflowId') | /workflow/:workflowId | 按工作流获取快照 | 版本快照 |
| @Get('restore/:versionId') | /restore/:versionId | 恢复快照 | 版本快照 |
| @Get(':id') | /:id | 获取快照详情 | 版本快照 |

### 5. workflow-status-history.controller.ts
| 方法 | 路径 | 描述 | 模块 |
|------|------|------|------|
| @Post() | / | 创建状态历史 | 状态历史 |

### 6. workflow-version.controller.ts
| 方法 | 路径 | 描述 | 模块 |
|------|------|------|------|
| @Post(':workflowId') | /:workflowId | 创建版本 | 版本管理 |
| @Get('workflow/:workflowId') | /workflow/:workflowId | 查询工作流版本 | 版本管理 |
| @Get(':id') | /:id | 获取版本详情 | 版本管理 |
| @Get('workflow/:workflowId/latest') | /workflow/:workflowId/latest | 获取最新版本 | 版本管理 |
| @Get('workflow/:workflowId/published') | /workflow/:workflowId/published | 获取已发布版本 | 版本管理 |
| @Post('rollback/:workflowId/:versionNumber') | /rollback/:workflowId/:versionNumber | 回滚版本 | 版本管理 |
| @Post('copy/:workflowId/:versionNumber') | /copy/:workflowId/:versionNumber | 复制版本 | 版本管理 |

## 不需要添加注解的控制器
- **operate-log.controller.ts**: 日志查询接口本身不需要记录日志，避免递归

## 实现步骤
1. 修改 workflow.controller.ts，添加 @OperateLog 注解
2. 修改 workflow-execution.controller.ts，添加 @OperateLog 注解
3. 修改 workflow-execution-log.controller.ts，添加 @OperateLog 注解
4. 修改 workflow-snapshot.controller.ts，添加 @OperateLog 注解
5. 修改 workflow-status-history.controller.ts，添加 @OperateLog 注解
6. 修改 workflow-version.controller.ts，添加 @OperateLog 注解
7. 运行 lint 和 typecheck 检查
