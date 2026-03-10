# 修复工作流创建时快照表存储默认节点问题

## 问题分析

用户反馈：创建工作流后，没有进入编辑页面，快照表仍然存储了默认节点。

经过代码检查发现：
1. 后端 `workflow.service.ts` 已经修改为保存空快照 `{"nodes": [], "edges": []}`
2. 但测试文件 `workflow.service.spec.ts` 仍然期望旧的默认节点数据（包含 start-node-default 和 end-node-default）
3. 这可能导致测试失败，或者后端服务需要重新编译

## 修复步骤

### Step 1: 更新后端测试文件
修改 `backend/src/modules/workflow/workflow.service.spec.ts`：
- 将 `expectedDefinition` 从包含默认节点改为空数据 `{"nodes": [], "edges": []}`
- 更新相关测试断言，不再检查 start-node-default 和 end-node-default

### Step 2: 重新编译后端服务
运行 `pnpm run build` 重新编译后端代码，确保修改生效。

### Step 3: 验证修复
- 运行后端测试确保通过
- 手动测试创建工作流，验证快照表保存空数据
