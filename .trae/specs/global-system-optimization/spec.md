# 全局系统优化 Spec

## Why
系统中存在多个上游节点属性选择器弹窗的重复实现，导致代码冗余、维护成本高、用户体验不一致。同时项目中可能存在不再使用的冗余代码和测试用例，影响代码质量和维护效率。

## What Changes
- 创建统一的 `UpstreamNodeSelector` 组件，封装上游节点属性选择弹窗的通用功能
- 重构 `OutputVariableItem.vue`、`UrlFieldSelector.vue`、`SwitchRuleEditor.vue` 使用统一组件
- 识别并删除项目中不再使用的冗余方法、测试用例及相关资源文件
- 对优化后的系统进行全面测试

## Impact
- Affected specs: 上游节点选择功能、值来源选择功能
- Affected code: 
  - `src/components/ValueSourceSelector.vue` (参考实现)
  - `src/components/OutputVariableItem.vue` (重构)
  - `src/components/UrlFieldSelector.vue` (重构)
  - `src/components/SwitchRuleEditor.vue` (重构)
  - 相关测试文件

## ADDED Requirements

### Requirement: 统一的上游节点属性选择器组件
系统 SHALL 提供一个可复用的 `UpstreamNodeSelector` 组件，用于在所有需要选择上游节点属性的场景中保持一致的用户体验。

#### Scenario: 基础选择功能
- **WHEN** 用户打开上游节点属性选择器
- **THEN** 显示上游节点列表，每个节点显示名称和数据类型标签

#### Scenario: 级联导航功能
- **WHEN** 用户点击具有子属性的选项
- **THEN** 进入下一级属性列表，显示"返回上一级"按钮
- **AND** 用户可以逐级返回

#### Scenario: 选择叶子节点
- **WHEN** 用户选择一个叶子节点（无子属性的选项）
- **THEN** 触发选择事件，关闭弹窗，返回选中的节点ID和属性路径

#### Scenario: 展开与选择分离
- **WHEN** 用户点击选项名称区域
- **THEN** 执行选择操作（如果是叶子节点则关闭弹窗）
- **WHEN** 用户点击展开按钮（箭头图标）
- **THEN** 仅展开子属性列表，不执行选择

#### Scenario: 空状态处理
- **WHEN** 没有上游节点时
- **THEN** 显示空状态提示："暂无上游节点，请先连接上游节点"

### Requirement: 冗余代码清理
系统 SHALL 不包含不再使用的代码、方法和测试用例。

#### Scenario: 未使用方法识别
- **WHEN** 执行代码清理任务
- **THEN** 识别并删除未被调用的方法

#### Scenario: 过时测试用例清理
- **WHEN** 执行测试清理任务
- **THEN** 删除与已删除功能相关的测试用例

### Requirement: 全面测试覆盖
系统 SHALL 在优化后通过所有功能测试、兼容性测试和性能测试。

#### Scenario: 功能测试通过
- **WHEN** 运行 `pnpm run test`
- **THEN** 所有测试用例通过

#### Scenario: 代码规范检查通过
- **WHEN** 运行 `pnpm run lint`
- **THEN** 无代码规范错误

#### Scenario: 构建成功
- **WHEN** 运行 `pnpm run build`
- **THEN** 构建成功完成

## MODIFIED Requirements

### Requirement: OutputVariableItem 组件重构
组件 SHALL 使用统一的 `UpstreamNodeSelector` 组件替代自行实现的级联选择弹窗。

### Requirement: UrlFieldSelector 组件重构
组件 SHALL 使用统一的 `UpstreamNodeSelector` 组件替代自行实现的级联选择弹窗。

### Requirement: SwitchRuleEditor 组件重构
组件 SHALL 使用统一的 `UpstreamNodeSelector` 组件替代自行实现的源属性选择弹窗。

## REMOVED Requirements

### Requirement: 重复的级联选择实现
**Reason**: 使用统一的 `UpstreamNodeSelector` 组件替代
**Migration**: 将现有组件中的级联选择逻辑替换为统一组件调用
