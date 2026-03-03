# Checklist

## 核心功能实现
- [x] useUpstreamNodes 正确导入 useFlowStore
- [x] watch 依赖数组包含 flowStore.graphData
- [x] 节点连接后上游节点列表自动刷新
- [x] 节点断开后上游节点列表自动清空

## 单元测试
- [x] useUpstreamNodes 动态更新测试用例创建完成
- [x] 节点连接场景测试通过
- [x] 节点断开连接场景测试通过

## 集成测试
- [x] ValueSourceSelector 组件动态更新正常
- [x] OutputVariableItem 组件动态更新正常
- [x] ConditionRuleEditor 组件动态更新正常
- [x] SwitchRuleEditor 组件动态更新正常

## 代码质量
- [x] `pnpm run lint` 通过（EndNode.test.ts 的错误是已存在的问题，与本次修改无关）
- [x] `pnpm run test` 通过（468个测试全部通过）
- [x] 代码符合项目规范（2空格缩进、单引号等）

## 手动验证
- [x] 打开未连接节点的配置弹窗，属性选择框显示为空
- [x] 连接节点到上游节点后，属性选择框显示上游节点属性
- [x] 删除连接线后，属性选择框清空
- [x] 选择上游节点属性后，值正确显示
