# 反序列化对象解析功能 Spec

## Why
当前反序列化节点配置时，用户需要手动输入输出类型结构，特别是嵌套对象时需要逐个添加属性，操作繁琐且容易出错。需要提供一个智能解析功能，让用户通过输入示例 JSON 对象，自动解析并生成完整的输出类型结构。

## What Changes
- 在 `OutputTypeEditor.vue` 组件中增加对象解析功能入口（图标按钮）
- 点击图标打开 Monaco 编辑器弹窗
- 用户在编辑器中输入 JSON 对象字符串
- 系统自动解析对象类型，如果是嵌套对象则递归解析到最底层
- 解析结果直接更新到输出类型配置中显示

## Impact
- Affected specs: 反序列化节点配置
- Affected code:
  - `src/components/variables/OutputTypeEditor.vue` - 添加解析功能 UI 和逻辑
  - `src/types/model/node.ts` - OutputTypeProperty 类型可能需要扩展

## ADDED Requirements
### Requirement: 对象解析功能
系统 SHALL 提供对象解析功能，允许用户在配置弹窗中通过输入 JSON 对象字符串，自动生成输出类型配置。

#### Scenario: 成功解析简单对象
- **WHEN** 用户点击解析图标，在弹出的 Monaco 编辑器中输入 `{"name": "test", "value": 123}`
- **THEN** 输出类型自动更新为：
  - outputData (object)
    - name: string
    - value: number

#### Scenario: 成功解析嵌套对象
- **WHEN** 用户点击解析图标，在弹出的 Monaco 编辑器中输入 `{"result": {"unionid": "z21HjQliSzpw0YWxxxxx", "boss": "true"}}`
- **THEN** 输出类型自动更新为：
  - outputData (object)
    - result (object)
      - unionid: string
      - boss: boolean

#### Scenario: 成功解析多层嵌套对象
- **WHEN** 用户输入 `{"user": {"profile": {"name": "John", "age": 30}}}`
- **THEN** 输出类型自动更新为：
  - outputData (object)
    - user (object)
      - profile (object)
        - name: string
        - age: number

#### Scenario: 成功解析数组类型
- **WHEN** 用户输入 `{"items": [{"id": 1}, {"id": 2}]}`
- **THEN** 输出类型自动更新为：
  - outputData (object)
    - items (array)
      - [0] (object)
        - id: number

#### Scenario: 解析失败时显示错误提示
- **WHEN** 用户输入的 JSON 格式无效
- **THEN** 显示错误提示，输出类型保持不变

#### Scenario: 空对象处理
- **WHEN** 用户输入 `{}`
- **THEN** 输出类型更新为 outputData (object)，无子属性

## MODIFIED Requirements
无

## REMOVED Requirements
无