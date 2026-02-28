# 节点尺寸调整计划

## 需求
将所有节点的宽度调整为 360，高度调整为 114

## 当前代码分析
在 `src/nodes/base/BaseNodeModel.ts` 中：
- `getDefaultWidth()` 方法返回 220
- `getDefaultHeight()` 方法返回 80

## 实现步骤

### Step 1: 修改节点宽度
在 `src/nodes/base/BaseNodeModel.ts` 中：
- 修改 `getDefaultWidth()` 方法的返回值从 `220` 改为 `360`

### Step 2: 修改节点高度
在 `src/nodes/base/BaseNodeModel.ts` 中：
- 修改 `getDefaultHeight()` 方法的返回值从 `80` 改为 `114`

### Step 3: 验证修改
运行 lint 检查确保代码正确

## 预期效果
所有节点（开始节点、结束节点、HTTP请求节点、条件节点、开关节点、延迟节点等）的尺寸将统一为：
- 宽度：360px
- 高度：114px
