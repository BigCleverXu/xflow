# 移除上游节点属性选择器中的"对象本身"选项 Spec

## Why
在节点属性选择器中，当属性类型为对象且有子属性时，会显示 "(对象本身)" 选项。但现在的交互设计已经改进，用户可以直接选择节点本身作为数据来源，因此这个选项是多余的，应该移除。

## What Changes
- 移除 `buildNestedOptions` 函数中添加 "(对象本身)" 选项的逻辑

## Impact
- Affected specs: 节点属性选择器交互
- Affected code:
  - `src/composables/useUpstreamNodes.ts`

## ADDED Requirements

### Requirement: 移除对象本身选项
节点属性选择器 SHALL NOT 显示 "(对象本身)" 选项，用户可以直接选择节点本身作为数据来源。

#### Scenario: 选择对象类型属性
- **WHEN** 用户选择一个对象类型的上游节点属性
- **THEN** 只显示该对象的子属性列表，不显示 "(对象本身)" 选项

#### Scenario: 选择整个节点输出
- **WHEN** 用户需要引用整个节点的输出数据
- **THEN** 直接选择节点本身，而非通过 "(对象本身)" 选项
