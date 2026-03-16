# 优化入参复制格式 - 生成Mock数据格式 Spec

## Why
当前"复制全部入参"功能复制的是入参定义信息（变量名、类型、是否必填），但用户在实际测试或接口调用场景中需要的是可直接使用的mock数据格式。需要优化复制格式，生成符合类型要求的mock数据，方便用户直接用于测试。

## What Changes
- 修改复制格式，将入参定义转换为 `{ "inputData": { ... } }` 结构
- 根据每个入参的数据类型生成对应的mock数据值
- string类型生成随机字符串
- boolean类型生成 true/false
- number类型生成随机数字
- object/array类型生成空对象/数组

## Impact
- Affected specs: 执行信息弹窗组件
- Affected code: `src/components/ExecutionInfoDialog.vue`

## ADDED Requirements

### Requirement: Mock数据格式生成
系统应根据入参定义生成符合类型的mock数据格式。

#### Scenario: 生成string类型mock数据
- **GIVEN** 入参定义包含 `userid` 属性，类型为 `string`
- **WHEN** 用户点击"复制全部入参"按钮
- **THEN** 生成的JSON格式为 `{ "inputData": { "userid": "随机字符串" } }`
- **AND** string类型的值应为随机生成的字符串

#### Scenario: 生成boolean类型mock数据
- **GIVEN** 入参定义包含 `isUser` 属性，类型为 `boolean`
- **WHEN** 用户点击"复制全部入参"按钮
- **THEN** 生成的JSON格式为 `{ "inputData": { "isUser": true } }`
- **AND** boolean类型的值应为 true 或 false

#### Scenario: 生成number类型mock数据
- **GIVEN** 入参定义包含 `age` 属性，类型为 `number`
- **WHEN** 用户点击"复制全部入参"按钮
- **THEN** 生成的JSON格式为 `{ "inputData": { "age": 0 } }`
- **AND** number类型的值应为数字

#### Scenario: 生成object类型mock数据
- **GIVEN** 入参定义包含 `config` 属性，类型为 `object`
- **WHEN** 用户点击"复制全部入参"按钮
- **THEN** 生成的JSON格式为 `{ "inputData": { "config": {} } }`
- **AND** object类型的值应为空对象 `{}`

#### Scenario: 生成array类型mock数据
- **GIVEN** 入参定义包含 `items` 属性，类型为 `array`
- **WHEN** 用户点击"复制全部入参"按钮
- **THEN** 生成的JSON格式为 `{ "inputData": { "items": [] } }`
- **AND** array类型的值应为空数组 `[]`

#### Scenario: 多个入参合并
- **GIVEN** 入参定义包含 `userid`(string)、`isUser`(boolean)、`age`(number)
- **WHEN** 用户点击"复制全部入参"按钮
- **THEN** 生成的JSON格式为：
  ```json
  {
    "inputData": {
      "userid": "随机字符串",
      "isUser": true,
      "age": 0
    }
  }
  ```
- **AND** 所有属性都放置在 `inputData` 对象内部

## MODIFIED Requirements

### Requirement: 复制功能提示信息
修改复制成功后的提示信息。

#### Scenario: 更新提示信息
- **WHEN** 用户成功复制mock数据
- **THEN** 显示"入参Mock数据已复制到剪贴板"提示
