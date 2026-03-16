# 优化执行信息弹窗 - 一键复制入参功能 Spec

## Why
当前执行信息弹窗虽然功能可用，但用户在需要复制输入参数时操作繁琐，需要逐个复制参数名称。为了提升用户体验，需要实现一键复制全部输入参数的功能。

## What Changes
- 在入参定义区域添加"复制全部入参"按钮
- 实现复制功能，将所有入参信息格式化后复制到剪贴板
- 复制成功后显示 toast 提示反馈

## Impact
- Affected specs: 执行信息弹窗组件
- Affected code: `src/components/ExecutionInfoDialog.vue`

## ADDED Requirements

### Requirement: 一键复制入参功能
系统应提供一键复制全部入参定义的功能，允许用户通过一次操作复制所有入参信息。

#### Scenario: 成功复制入参
- **GIVEN** 执行信息弹窗已打开
- **AND** 入参定义列表不为空
- **WHEN** 用户点击"复制全部入参"按钮
- **THEN** 系统将所有入参信息格式化为 JSON 格式复制到剪贴板
- **AND** 显示"入参定义已复制到剪贴板"的成功提示

#### Scenario: 无入参时复制
- **GIVEN** 执行信息弹窗已打开
- **AND** 入参定义列表为空
- **WHEN** 用户点击"复制全部入参"按钮
- **THEN** 系统提示"暂无入参定义"

### Requirement: UI 设计一致性
新增功能应与现有界面风格保持一致。

#### Scenario: 按钮样式一致性
- **GIVEN** 执行信息弹窗已打开
- **WHEN** 用户查看入参定义区域
- **THEN** "复制全部入参"按钮应与"请求地址"区域的复制按钮样式一致
- **AND** 按钮位置应在入参定义标题旁边，便于用户发现

## 复制内容格式
复制的入参信息应采用以下 JSON 格式：
```json
{
  "inputVariables": [
    {
      "name": "变量名",
      "type": "数据类型",
      "required": true/false
    }
  ]
}
```
