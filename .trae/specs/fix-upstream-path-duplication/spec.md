# 修复上游节点属性路径重复问题 Spec

## Why
在选择上游节点属性时，嵌套属性的路径显示错误。例如，开始节点定义了输入类型为对象 `a`，`a` 下面有子属性 `c`，前端渲染出来的是 "开始.a.a.c"，实际应该是 "开始.a.c"。

## What Changes
- 修复 `ValueSourceSelector.vue` 中 `selectOption` 函数的路径拼接逻辑
- 修复 `UpstreamNodeSelector.vue` 中 `selectOption` 函数的路径拼接逻辑

## Impact
- Affected specs: 节点属性选择器
- Affected code:
  - `src/components/ValueSourceSelector.vue`
  - `src/components/UpstreamNodeSelector.vue`

## Root Cause Analysis

在 `buildNestedOptions` 函数中，`option.value` 已经是完整的属性路径（如 "a.c"），但在 `selectOption` 函数中，代码又把 `activePath` 中的属性路径和 `option.value` 拼接在一起，导致路径重复。

**示例流程：**
1. 用户选择节点 "开始" → `activePath = ['node-id']`
2. 用户点击属性 "a" 进入子属性 → `activePath = ['node-id', 'a']`
3. 用户选择子属性 "c" → `option.value = 'a.c'`（已经是完整路径）
4. 当前代码拼接：`pathParts = ['a']`，然后 `fieldPath = 'a' + '.' + 'a.c' = 'a.a.c'` ❌
5. 正确结果：`fieldPath = 'a.c'` ✓

## ADDED Requirements

### Requirement: 正确构建属性路径
节点属性选择器 SHALL 正确构建嵌套属性的路径，不产生重复的路径段。

#### Scenario: 选择嵌套属性
- **WHEN** 用户选择一个对象类型的上游节点，然后选择其嵌套属性
- **THEN** 显示的路径应为 `节点名.属性名.子属性名`，不重复属性名

#### Scenario: 选择直接属性
- **WHEN** 用户选择一个上游节点的直接属性
- **THEN** 显示的路径应为 `节点名.属性名`
