# 修复结束节点嵌套变量引用问题 Spec

## Why
当前结束节点在处理包含子属性的对象类型输出变量时，后端无法正确处理嵌套结构的数据引用。当父变量（如 `a`）包含子属性（如 `id`），且子属性引用了上游节点的特定属性时，后端返回了整个上游节点数据而非指定的属性值。

具体问题：
1. 前端配置了 `a.id` 引用上游节点的 `data.id` 属性
2. 预期返回：`{"a":{"id":xxx}}` - 仅包含上游节点的 `id` 属性值
3. 实际返回：`{"a":{"id":<整个上游节点对象>}}` - 包含了整个上游节点数据

## What Changes
- 修改 `end-node.executor.ts` 中的输出变量处理逻辑，添加对嵌套 `children` 结构的支持
- 确保子属性能够正确引用上游节点属性，而非获取整个节点数据
- 修复输出数据的组装逻辑，严格按照嵌套结构返回预期格式

## Impact
- Affected specs: 结束节点输出变量配置
- Affected code:
  - `backend/src/modules/workflow/executors/nodes/end-node.executor.ts`

## ADDED Requirements

### Requirement: 结束节点支持嵌套变量引用
结束节点执行器 SHALL 支持处理包含 `children` 的嵌套变量结构，确保子属性能够正确引用上游节点属性。

#### Scenario: 子属性引用上游节点特定属性
- **WHEN** 用户在结束节点定义了对象类型变量 `a`，其子属性 `id` 引用了上游节点的 `data.id` 属性
- **AND** 上游节点输出为 `{ status: 200, data: { id: 1, name: "test" } }`
- **THEN** 返回结果应为 `{ "a": { "id": 1 } }`
- **AND** 不应包含上游节点的其他属性

#### Scenario: 父变量为固定值，子属性引用上游
- **WHEN** 父变量 `a` 设置为固定值 `{}`
- **AND** 子属性 `id` 引用上游节点的 `data.id`
- **THEN** 返回结果应为 `{ "a": { "id": <上游节点data.id的值> } }`

#### Scenario: 多个子属性各自引用不同上游
- **WHEN** 对象 `a` 有多个子属性（`id`、`name`）
- **AND** 每个子属性分别引用不同上游节点或不同属性路径
- **THEN** 返回结果应正确组装所有引用的属性值

### Requirement: 输出数据格式严格匹配定义
系统 SHALL 严格按照变量定义的类型和结构返回数据。

#### Scenario: 对象类型变量返回格式
- **WHEN** 变量类型为 OBJECT 且定义了子属性
- **THEN** 返回结果应符合 `{ <varName>: { <childName>: <value>, ... } }` 格式

#### Scenario: 保持非嵌套变量的现有行为
- **WHEN** 变量为简单类型（string/number/boolean）无子属性
- **THEN** 行为保持不变

## MODIFIED Requirements

### Requirement: VariableItemBase 子属性上游引用支持
`VariableItemBase` 组件 SHALL 在变量为对象类型且有子属性时：
- 允许子属性选择上游节点属性作为值来源
- 父变量本身保持禁用状态（已有子属性时不能选择上游）
- 向后兼容：保持现有 UI 行为不变

## REMOVED Requirements
无

## Technical Details

### 当前问题分析
问题位于 `end-node.executor.ts` 的输出变量处理逻辑：

```typescript
// 当前代码只处理顶层变量，不处理嵌套的 children
for (const variable of outputVariables) {
  const varName = variable.name || variable.id;
  // ... 处理固定值或上游引用
  outputData[varName] = value;  // 直接赋值，不处理 children
}
```

### 修复方案
需要添加递归处理逻辑来支持嵌套结构：

```typescript
interface OutputVariable {
  id: string;
  name: string;
  type: DataType;
  isFixedValue?: boolean;
  fixedValue?: any;
  sourceNodeId?: string;
  sourceFieldPath?: string;
  children?: OutputVariable[];  // 新增：支持嵌套结构
}

const processVariable = (variable: OutputVariable, context: NodeExecutionContext): any => {
  // 1. 如果有子属性，递归处理每个子属性
  if (variable.children && variable.children.length > 0) {
    const result: Record<string, any> = {};
    for (const child of variable.children) {
      result[child.name] = processVariable(child, context);
    }
    return result;
  }

  // 2. 如果是固定值，返回固定值
  if (variable.isFixedValue) {
    return variable.fixedValue;
  }

  // 3. 如果引用上游节点，返回指定属性值
  if (variable.sourceNodeId) {
    const nodeOutput = context.outputCache.get(variable.sourceNodeId);
    if (nodeOutput !== undefined) {
      return variable.sourceFieldPath
        ? getNestedValue(nodeOutput, variable.sourceFieldPath)
        : nodeOutput;
    }
  }

  return undefined;
};
```

### 数据结构变化
前端传递给后端的 `outputVariables` 可能包含嵌套的 `children` 结构，需要后端能够正确解析这个嵌套结构。
