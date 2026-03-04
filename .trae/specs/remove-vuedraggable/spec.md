# 移除 vuedraggable 插件 Spec

## Why
项目需要移除 vuedraggable 插件依赖，可能是由于不再需要拖拽功能或计划使用其他方案实现拖拽功能。

## What Changes
- 从 package.json 中删除 vuedraggable 依赖
- 从 OutputPropertiesEditor.vue 组件中移除 draggable 组件的使用
- 从 vite.config.ts 中移除 vuedraggable 相关的打包配置
- 确保项目编译和运行正常

## Impact
- Affected specs: 无
- Affected code: 
  - package.json
  - src/components/OutputPropertiesEditor.vue
  - vite.config.ts

## ADDED Requirements

### Requirement: 移除 vuedraggable 依赖
系统 SHALL 从项目依赖中完全移除 vuedraggable 插件。

#### Scenario: 成功移除依赖
- **WHEN** 执行 pnpm remove vuedraggable 命令
- **THEN** package.json 中不再包含 vuedraggable 依赖
- **AND** pnpm-lock.yaml 中不再包含 vuedraggable 相关内容

### Requirement: 移除组件使用
系统 SHALL 移除所有使用 vuedraggable 的代码。

#### Scenario: 移除组件导入和使用
- **WHEN** 检查 OutputPropertiesEditor.vue 文件
- **THEN** 文件中不再包含 `import draggable from 'vuedraggable'` 导入语句
- **AND** 模板中不再使用 `<draggable>` 组件
- **AND** 保留原有的列表渲染功能，仅移除拖拽功能

### Requirement: 清理打包配置
系统 SHALL 清理与 vuedraggable 相关的打包配置。

#### Scenario: 移除打包配置
- **WHEN** 检查 vite.config.ts 文件
- **THEN** manualChunks 函数中不再包含 vuedraggable 相关的代码块配置

### Requirement: 项目正常运行
系统 SHALL 确保移除插件后项目能正常编译和运行。

#### Scenario: 编译成功
- **WHEN** 执行 pnpm run build 命令
- **THEN** 编译成功完成，无错误提示

#### Scenario: 开发服务器启动成功
- **WHEN** 执行 pnpm run serve 命令
- **THEN** 开发服务器成功启动，无错误提示

## MODIFIED Requirements
无

## REMOVED Requirements
无
