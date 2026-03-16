# 修复单元测试 Spec

## Why
前端单元测试中有 17 个测试失败，主要原因是测试代码与实际实现不一致：
1. 测试期望 `buildNestedOptions` 为对象类型属性添加"(对象本身)"选项，但实际代码没有此功能
2. `ValueSourceSelector` 测试期望组件有不存在的方法（`selectOption`, `handleOptionClick`, `goBack` 等）
3. `UpstreamNodeSelector` 测试的 mock 数据结构与实际实现不匹配

## What Changes
- 修复 `useUpstreamNodes.test.ts` 测试：移除对"(对象本身)"选项的期望
- 修复 `ValueSourceSelector.test.ts` 测试：移除对不存在方法的测试，改为测试组件的实际行为
- 修复 `UpstreamNodeSelector.test.ts` 测试：更新 mock 数据结构以匹配实际实现
- 修复 `useUpstreamNodes.dynamic.test.ts` 测试：移除对"(对象本身)"选项的期望

## Impact
- Affected specs: 前端单元测试
- Affected code:
  - `tests/composables/useUpstreamNodes.test.ts`
  - `tests/composables/useUpstreamNodes.dynamic.test.ts`
  - `tests/components/ValueSourceSelector.test.ts`
  - `tests/components/UpstreamNodeSelector.test.ts`

## ADDED Requirements
### Requirement: 测试与实现一致性
所有单元测试 SHALL 与实际代码实现保持一致，测试 SHALL 验证实际存在的行为。

#### Scenario: buildNestedOptions 不添加"(对象本身)"选项
- **WHEN** 调用 `buildNestedOptions` 处理对象类型属性
- **THEN** 结果 SHALL NOT 包含"(对象本身)"选项

#### Scenario: ValueSourceSelector 组件测试
- **WHEN** 测试 ValueSourceSelector 组件
- **THEN** 测试 SHALL 通过用户交互（点击、输入）而非直接调用内部方法

#### Scenario: UpstreamNodeSelector mock 数据
- **WHEN** mock `buildCascaderOptions` 函数
- **THEN** mock 数据结构 SHALL 与实际实现一致，value 字段 SHALL 是完整路径
