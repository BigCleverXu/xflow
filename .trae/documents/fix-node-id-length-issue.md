# 修复 WorkflowExecutionLog node_id 字段长度超限问题

## 问题描述
错误信息：`The provided value for the column is too long for the column's type. Column: node_id`

- `WorkflowExecutionLog` 表的 `node_id` 字段定义为 `@db.VarChar(36)`
- Logic Flow 节点的 ID 可能超过 36 个字符
- 当节点执行器保存日志时，`nodeId` 长度超出数据库列的限制导致插入失败

## 修复方案

### 方案：将 node_id 字段长度从 VarChar(36) 增加到 VarChar(100)

**修改文件：**
1. `/Users/jackxu/Desktop/code/vue/workflow/backend/prisma/schema.prisma`
   - 将 `WorkflowExecutionLog` 模型中的 `nodeId` 字段从 `@db.VarChar(36)` 改为 `@db.VarChar(100)`

**执行数据库迁移：**
2. 运行 `pnpm prisma migrate dev` 生成新的迁移文件
3. 运行 `pnpm prisma migrate deploy` 应用迁移到数据库

## 修复步骤

1. 修改 `prisma/schema.prisma` 中 `WorkflowExecutionLog` 模型的 `nodeId` 字段长度
2. 生成数据库迁移：`pnpm prisma migrate dev --name alter_workflow_execution_log_node_id_length`
3. 应用迁移：`pnpm prisma migrate deploy`
4. 验证修复

## 验证方式
- 检查数据库中 `workflow_execution_log` 表的 `node_id` 列长度是否为 100
- 运行工作流执行测试，确认日志可以正常记录