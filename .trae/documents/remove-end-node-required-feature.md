# 删除结束节点必填/可选功能计划

## 背景
结束节点（end-node）使用 `OutputVariablesEditor` 和 `OutputVariableItem` 组件来配置输出变量。当前这些组件中包含"必填/可选"切换按钮，但结束节点不需要这个功能，因为输出变量的必填性没有实际意义。

开始节点（start-node）使用 `InputVariablesEditor` 和 `InputVariableItem` 组件，这些组件中的"必填/可选"功能需要保留，因为它们用于验证用户输入。

## 影响范围
- `InputVariable` 类型被开始节点和结束节点共用，`required` 字段需要保留
- 只需修改结束节点相关的组件

## 实施步骤

### 步骤 1：修改 OutputVariableItem.vue
删除"必填/可选"相关代码：
1. 删除 `toggleRequired` 方法（第109-114行）
2. 删除模板中的"必填/可选"按钮（第272-274行）
3. 删除 `addChildToSelf` 方法中创建子变量时的 `required: false`（第216行）

### 步骤 2：修改 OutputVariablesEditor.vue
删除创建变量时的 `required` 字段：
1. 删除 `createOutputVariable` 函数中的 `required: false`（第42行）

### 步骤 3：运行 lint 检查
确保代码没有 TypeScript 错误

### 步骤 4：验证功能
确认结束节点配置正常工作，开始节点的"必填/可选"功能不受影响

## 不修改的文件
- `src/types/model/node.ts` - `InputVariable` 类型中的 `required` 字段保留（开始节点需要）
- `src/components/InputVariableItem.vue` - 保留"必填/可选"功能（开始节点使用）
- `src/components/InputVariablesEditor.vue` - 保留 `required: false`（开始节点使用）
- `src/components/InputVariablesDialog.vue` - 保留必填验证逻辑（开始节点使用）
- `src/nodes/executors/nodes/startNode.ts` - 保留必填验证逻辑（开始节点使用）
