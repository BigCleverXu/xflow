# 节点配置自动保存功能规范

## Why

当前系统在用户完成节点配置编辑并执行保存操作后，仅更新了 LogicFlow 的内存数据，未自动调用后端保存接口，导致用户需要额外手动点击"保存"按钮才能完成配置持久化，操作流程繁琐，用户体验不佳。

## What Changes

- 在 `NodeConfig.vue` 组件中增加自动保存触发机制
- 在 `WorkflowEditor.vue` 中增加节点配置保存后的自动持久化逻辑
- 确保节点配置保存后自动触发工作流快照保存到后端
- 添加保存状态反馈，提升用户体验

## Impact

- 受影响的组件：`NodeConfig.vue`、`WorkflowEditor.vue`
- 受影响的 API：`workflowSnapshotApi.saveDraft()`
- 用户体验：减少手动操作步骤，提升工作效率

## ADDED Requirements

### Requirement: 节点配置自动保存

系统 SHALL 在用户完成节点配置保存后，自动触发后端持久化操作。

#### Scenario: 用户保存节点配置后自动持久化

- **WHEN** 用户在节点配置面板中点击保存按钮，且配置验证通过
- **THEN** 系统应自动调用后端保存接口，将最新的工作流定义（包含节点配置）持久化到数据库
- **AND** 显示保存成功的提示信息
- **AND** 更新 `hasUnsavedChanges` 状态为 `false`

#### Scenario: 保存失败时的错误处理

- **WHEN** 节点配置保存后自动触发后端持久化操作失败
- **THEN** 系统应显示错误提示信息
- **AND** 保持 `hasUnsavedChanges` 状态为 `true`，提醒用户有未保存的更改

#### Scenario: 只读模式下不触发自动保存

- **WHEN** 当前工作流版本为已发布状态（只读模式）
- **THEN** 节点配置保存功能应被禁用
- **AND** 不触发任何后端保存操作

### Requirement: 保存状态反馈

系统 SHALL 提供清晰的保存状态反馈，让用户了解当前保存进度。

#### Scenario: 显示保存进度

- **WHEN** 系统正在执行节点配置保存或后端持久化操作
- **THEN** 应显示加载状态（如按钮禁用、加载动画等）
- **AND** 防止用户重复提交

#### Scenario: 保存成功反馈

- **WHEN** 节点配置保存并持久化成功
- **THEN** 显示成功提示消息
- **AND** 自动关闭节点配置面板

## MODIFIED Requirements

### Requirement: 节点配置更新流程

原有的节点配置更新流程需要扩展，增加后端持久化步骤。

**修改前**：
1. 用户编辑节点配置
2. 点击保存按钮
3. 更新 LogicFlow 内存数据
4. 关闭配置面板
5. 用户需要手动点击"保存"按钮持久化

**修改后**：
1. 用户编辑节点配置
2. 点击保存按钮
3. 更新 LogicFlow 内存数据
4. 自动调用后端 API 持久化工作流定义
5. 关闭配置面板
6. 显示保存成功提示

## Implementation Notes

### 技术方案

采用事件驱动的方式实现自动保存：

1. **NodeConfig.vue**：
   - 在 `saveConfig` 成功后，通过 `emit` 发送 `save` 事件
   - 该事件携带更新后的节点数据

2. **WorkflowEditor.vue**：
   - 监听 `NodeConfig` 组件的 `save` 事件
   - 在事件处理函数中调用 `workflowSnapshotApi.saveDraft()` 进行持久化
   - 复用现有的 `handleSave` 逻辑，避免代码重复

### 代码变更点

1. `NodeConfig.vue`：
   - 在 `handleSaveConfig` 方法中，成功保存后 emit `save` 事件

2. `WorkflowEditor.vue`：
   - 添加 `handleNodeConfigSave` 方法处理节点配置保存事件
   - 在 `NodeConfig` 组件上绑定 `@save` 事件监听器
   - 确保保存操作不会重复触发（防抖或状态检查）

### 注意事项

- 避免重复保存：如果用户快速修改多个节点，应该合并保存请求
- 保持用户体验：保存操作应该是透明的，不打断用户操作流程
- 错误处理：保存失败时应该给出明确的错误提示，并保持未保存状态
