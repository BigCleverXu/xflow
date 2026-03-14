# 修复序列化节点配置面板显示问题

## 问题描述
序列化节点在配置面板中显示了不应该显示的区域：
1. **输入字段区域** - 显示了 `InputFieldSelector` 组件，但序列化节点应该使用 `ValueSourceSelector`（通过配置模式已正确配置）
2. **输出配置区域** - 显示了输出数据类型选择器，但序列化节点的输出是固定的 `outputData [string]`，不需要用户配置

## 原因分析
在 `NodeConfig.vue` 中：
- "输入字段"区域的显示条件没有排除序列化节点
- "输出配置"区域的显示条件没有排除序列化节点

当前条件：
```vue
v-if="
  hasInputAnchor &&
  !isConditionNode &&
  !isSwitchNode &&
  !isDelayNode &&
  !isEndNode &&
  !isHttpRequestNode
"
```

## 修复方案

### 1. 修改 `src/composables/useNodeConfig.ts`
添加 `isSerializeNode` 计算属性并导出：

```typescript
const isSerializeNode = computed(() => node.value?.type === 'serialize-node')
```

在返回对象中添加：
```typescript
isSerializeNode,
```

### 2. 修改 `src/components/NodeConfig.vue`

#### 2.1 在脚本中导入 `isSerializeNode`
从 `useNodeConfig` 中解构获取 `isSerializeNode`

#### 2.2 修改"输入字段"区域的显示条件
```vue
v-if="
  hasInputAnchor &&
  !isConditionNode &&
  !isSwitchNode &&
  !isDelayNode &&
  !isEndNode &&
  !isHttpRequestNode &&
  !isSerializeNode
"
```

#### 2.3 修改"输出配置"区域的显示条件
```vue
v-if="
  hasOutputAnchor &&
  !isConditionNode &&
  !isSwitchNode &&
  !isDelayNode &&
  !isEndNode &&
  !isHttpRequestNode &&
  !isSerializeNode
"
```

## 预期效果
修复后，序列化节点的配置面板将只显示：
1. **节点名称** - 可编辑节点名称
2. **节点配置** - 显示 `inputValue` 字段，使用 `ValueSourceSelector` 组件

不再显示：
- 输入字段区域（InputFieldSelector）
- 输出配置区域（输出数据类型选择器）

## 验证步骤
1. 运行 `pnpm run lint` 检查代码规范
2. 运行 `pnpm run typecheck` 检查类型定义
3. 运行 `pnpm run test` 确保测试通过
4. 运行 `pnpm run build` 确保构建成功
