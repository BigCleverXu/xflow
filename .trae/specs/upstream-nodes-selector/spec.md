# 字段选择下拉菜单全上游节点支持 Spec

## Why

当前字段选择下拉菜单仅允许选择被连接的上一个节点数据，用户无法选择更上游节点的数据字段。这限制了复杂流程中数据引用的灵活性，用户需要通过中间节点逐层传递数据，增加了不必要的复杂性。

## What Changes

- 修改 `getUpstreamNodes` 函数，从仅获取直接上游节点改为递归获取所有上游节点
- 在下拉菜单中按节点层级顺序展示所有上游节点的可用数据字段
- 确保正确处理循环引用和重复节点的情况

## Impact

- Affected specs: 级联选择器输入字段组件
- Affected code:
  - `src/components/InputFieldSelector.vue` - 修改 `getUpstreamNodes` 函数
  - `src/components/InputNodeVariableItem.vue` - 可能需要调整展示逻辑

## ADDED Requirements

### Requirement: 全上游节点获取

系统 SHALL 支持获取当前节点之前的所有已连接节点数据。

#### Scenario: 获取所有上游节点

- **WHEN** 用户打开字段选择下拉菜单时
- **THEN** 系统递归遍历所有上游连接边
- **AND** 返回所有可达的上游节点列表
- **AND** 节点按距离当前节点的远近排序（直接上游优先）

#### Scenario: 处理循环引用

- **WHEN** 图中存在循环连接时
- **THEN** 系统正确识别并避免无限循环
- **AND** 每个节点只被收集一次

#### Scenario: 处理多分支上游

- **WHEN** 当前节点有多个上游分支时
- **THEN** 系统收集所有分支的上游节点
- **AND** 按分支顺序展示节点

### Requirement: 下拉菜单展示优化

系统 SHALL 在下拉菜单中完整展示所有上游节点的可用数据字段。

#### Scenario: 展示节点层级信息

- **WHEN** 显示上游节点列表时
- **THEN** 每个节点显示其名称和类型
- **AND** 可选显示节点与当前节点的距离层级

#### Scenario: 字段选择准确性

- **WHEN** 用户选择某个上游节点的字段时
- **THEN** 系统正确记录 `sourceNodeId` 和 `sourceFieldPath`
- **AND** 数据不会与其他节点混淆

### Requirement: 交互体验优化

系统 SHALL 确保界面交互流畅，选择操作响应及时。

#### Scenario: 大量节点性能

- **WHEN** 上游节点数量较多时（超过10个）
- **THEN** 下拉菜单仍然响应迅速
- **AND** 支持滚动浏览所有选项

## MODIFIED Requirements

### Requirement: 上游节点获取函数（重构）

系统 SHALL 重构 `getUpstreamNodes` 函数以支持递归获取所有上游节点。

**变更内容**：

- 将单层过滤改为递归遍历
- 添加已访问节点集合防止循环
- 按距离排序返回节点列表

## REMOVED Requirements

无移除的需求。
