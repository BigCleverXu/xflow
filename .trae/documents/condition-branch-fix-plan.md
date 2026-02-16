# 条件判断节点分支选择修复计划

## 问题分析

### 当前问题
用户配置的条件规则（`conditionRules`）无论设置如何，输出结果始终只在 true 分支输出，不会在 false 分支输出。

### 根本原因
1. **执行器未处理 `conditionRules`**：`executeConditionNode` 函数只处理了简单的 `condition` 字符串表达式，没有处理用户在 UI 中配置的 `conditionRules` 数组
2. **`conditionRules` 数据结构**：包含复杂的规则配置：
   - `sourceNodeId`: 源节点 ID
   - `sourceFieldPath`: 源字段路径
   - `operator`: 比较运算符（>, <, ==, !=, >=, <=）
   - `targetType`: 目标类型（node 或 fixed）
   - `targetNodeId`: 目标节点 ID
   - `targetFieldPath`: 目标字段路径
   - `fixedValue`: 固定值

### 当前代码流程
1. 用户在 `ConditionRuleEditor.vue` 中配置 `conditionRules`
2. 规则存储在节点的 `properties.conditionRules` 中
3. 执行时 `executeConditionNode` 只读取 `condition` 属性，忽略 `conditionRules`
4. `useFlowExecutor.ts` 根据结果选择分支，但结果始终基于错误的条件

## 修复方案

### 1. 修改 `executeConditionNode` 执行器
**文件**: `src/nodes/executors/index.ts`

修改内容：
- 添加处理 `conditionRules` 的逻辑
- 当 `conditionRules` 存在时，依次评估每条规则
- 支持从上游节点获取数据进行比较
- 返回正确的布尔结果

### 2. 规则评估逻辑
```
对于每条规则：
1. 获取源值：从上游节点输出中获取 sourceNodeId 对应的数据，按 sourceFieldPath 提取值
2. 获取目标值：
   - 如果 targetType === 'fixed'：使用 fixedValue
   - 如果 targetType === 'node'：从上游节点输出中获取 targetNodeId 对应的数据
3. 执行比较：根据 operator 进行比较运算
4. 返回结果：所有规则的 AND 结果（或根据需求设计）
```

### 3. 测试覆盖
- 添加 `conditionRules` 执行的单元测试
- 测试各种运算符场景
- 测试固定值和节点属性比较

## 实施步骤

### 步骤 1: 修改执行器
修改 `executeConditionNode` 函数，添加 `conditionRules` 处理逻辑

### 步骤 2: 添加辅助函数
创建规则评估辅助函数：
- `evaluateConditionRule`: 评估单条规则
- `getNodeOutputValue`: 从节点输出中获取指定路径的值
- `compareValues`: 根据运算符比较两个值

### 步骤 3: 更新单元测试
添加针对 `conditionRules` 的测试用例

### 步骤 4: 验证
运行测试确保修复正确

## 预期结果
- 当条件判断为 true 时，数据从 true 输出口输出
- 当条件判断为 false 时，数据从 false 输出口输出
- 支持多规则组合判断
