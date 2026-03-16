# 组件分类重构计划

## 一、现状分析

当前 `src/components` 目录下有约 45 个组件文件平铺在同一层级，存在以下问题：

1. 组件数量多，查找困难
2. 功能相似的组件分散，缺乏组织
3. 导入路径不够语义化

## 二、分类方案

根据组件功能职责，将组件分为以下 7 个子目录：

### 1. `flow/` - 流程编辑器核心组件

与流程编辑器主界面直接相关的组件。

| 组件                     | 说明         |
| ------------------------ | ------------ |
| FlowEditor.vue           | 主编辑器容器 |
| FlowToolbar.vue          | 工具栏       |
| FlowStatusBar.vue        | 状态栏       |
| FlowNodeLibraryPanel.vue | 节点库面板   |
| EdgeContextMenu.vue      | 边上下文菜单 |

### 2. `node-config/` - 节点配置组件 (已存在，需补充)

用于节点配置面板的组件，该目录已存在部分组件。

**现有组件保留：**

- ConfigSection.vue
- NodeConfigFields.vue
- NodeConfigFooter.vue
- NodeConfigHeader.vue
- NodeNameField.vue
- OutputConfigSection.vue

**新增组件：**
| 组件 | 说明 |
|------|------|
| NodeConfig.vue | 节点配置主面板 |
| InputFieldSelector.vue | 输入字段选择器 |
| RetryCountField.vue | 重试次数字段 |

### 3. `http-params/` - HTTP 请求参数组件

HTTP 请求相关的参数配置组件。

| 组件                  | 说明                   |
| --------------------- | ---------------------- |
| HttpParamsConfig.vue  | HTTP 参数配置容器(Tab) |
| AuthParamsEditor.vue  | 鉴权参数编辑器         |
| BodyParamsEditor.vue  | 请求体编辑器           |
| HeadersEditor.vue     | 请求头编辑器           |
| QueryParamsEditor.vue | 查询参数编辑器         |
| UrlFieldSelector.vue  | URL 字段选择器         |

### 4. `variables/` - 变量编辑组件

输入/输出变量的编辑组件。

| 组件                       | 说明           |
| -------------------------- | -------------- |
| InputVariablesEditor.vue   | 输入变量编辑器 |
| InputVariableItem.vue      | 输入变量项     |
| InputVariablesDialog.vue   | 输入变量对话框 |
| InputNodeVariableItem.vue  | 输入节点变量项 |
| OutputVariablesEditor.vue  | 输出变量编辑器 |
| OutputVariableItem.vue     | 输出变量项     |
| OutputPropertiesEditor.vue | 输出属性编辑器 |
| OutputPropertyItem.vue     | 输出属性项     |
| OutputTypeEditor.vue       | 输出类型编辑器 |
| OutputTypeItem.vue         | 输出类型项     |

### 5. `rules/` - 规则编辑组件

条件和分支规则的配置组件。

| 组件                    | 说明           |
| ----------------------- | -------------- |
| ConditionRuleEditor.vue | 条件规则编辑器 |
| SwitchRuleEditor.vue    | 分支规则编辑器 |

### 6. `selectors/` - 选择器组件

各种数据选择器组件。

| 组件                     | 说明           |
| ------------------------ | -------------- |
| UpstreamNodeSelector.vue | 上游节点选择器 |
| ValueSourceSelector.vue  | 值来源选择器   |

### 7. `logs-info/` - 日志组件

日志显示相关组件。

| 组件                    | 说明           |
| ----------------------- | -------------- |
| LogPanel.vue            | 日志面板       |
| LogDrawer.vue           | 日志抽屉       |
| LogDetailDialog.vue     | 日志详情对话框 |
| ExecutionInfoDialog.vue | 执行信息对话框 |

### 8. `ui/` - UI 基础组件 (保持不变)

shadcn-vue 基础 UI 组件，已有良好结构，不做调整。

## 三、目录结构预览

```
src/components/
├── flow/                    # 流程编辑器核心
│   ├── FlowEditor.vue
│   ├── FlowToolbar.vue
│   ├── FlowStatusBar.vue
│   ├── FlowNodeLibraryPanel.vue
│   └── EdgeContextMenu.vue
├── node-config/             # 节点配置
│   ├── NodeConfig.vue
│   ├── ConfigSection.vue
│   ├── NodeConfigFields.vue
│   ├── NodeConfigFooter.vue
│   ├── NodeConfigHeader.vue
│   ├── NodeNameField.vue
│   ├── OutputConfigSection.vue
│   ├── InputFieldSelector.vue
│   └── RetryCountField.vue
├── http-params/             # HTTP参数配置
│   ├── HttpParamsConfig.vue
│   ├── AuthParamsEditor.vue
│   ├── BodyParamsEditor.vue
│   ├── HeadersEditor.vue
│   ├── QueryParamsEditor.vue
│   └── UrlFieldSelector.vue
├── variables/               # 变量编辑
│   ├── InputVariablesEditor.vue
│   ├── InputVariableItem.vue
│   ├── InputVariablesDialog.vue
│   ├── InputNodeVariableItem.vue
│   ├── OutputVariablesEditor.vue
│   ├── OutputVariableItem.vue
│   ├── OutputPropertiesEditor.vue
│   ├── OutputPropertyItem.vue
│   ├── OutputTypeEditor.vue
│   └── OutputTypeItem.vue
├── rules/                   # 规则编辑
│   ├── ConditionRuleEditor.vue
│   └── SwitchRuleEditor.vue
├── selectors/               # 选择器
│   ├── UpstreamNodeSelector.vue
│   └── ValueSourceSelector.vue
├── logs-info/                    # 日志组件
│   ├── LogPanel.vue
│   ├── LogDrawer.vue
│   ├── LogDetailDialog.vue
│   └── ExecutionInfoDialog.vue
└── ui/                      # UI基础组件(保持不变)
    ├── alert-dialog/
    ├── alert/
    ├── badge/
    ├── button/
    ├── ...
    └── tooltip/
```

## 四、实施步骤

### 步骤 1: 创建目录结构

创建新的子目录：`flow/`、`http-params/`、`variables/`、`rules/`、`selectors/`、`logs-info/`

### 步骤 2: 移动组件文件

按照分类方案将组件移动到对应目录

### 步骤 3: 更新导入路径

更新所有引用这些组件的文件中的导入路径

### 步骤 4: 验证

运行 `pnpm run typecheck` 和 `pnpm run lint` 确保无错误

## 五、需要更新的导入路径映射

| 旧路径                                    | 新路径                                              |
| ----------------------------------------- | --------------------------------------------------- |
| `@/components/FlowEditor.vue`             | `@/components/flow/FlowEditor.vue`                  |
| `@/components/FlowToolbar.vue`            | `@/components/flow/FlowToolbar.vue`                 |
| `@/components/FlowStatusBar.vue`          | `@/components/flow/FlowStatusBar.vue`               |
| `@/components/FlowNodeLibraryPanel.vue`   | `@/components/flow/FlowNodeLibraryPanel.vue`        |
| `@/components/EdgeContextMenu.vue`        | `@/components/flow/EdgeContextMenu.vue`             |
| `@/components/NodeConfig.vue`             | `@/components/node-config/NodeConfig.vue`           |
| `@/components/InputFieldSelector.vue`     | `@/components/node-config/InputFieldSelector.vue`   |
| `@/components/RetryCountField.vue`        | `@/components/node-config/RetryCountField.vue`      |
| `@/components/HttpParamsConfig.vue`       | `@/components/http-params/HttpParamsConfig.vue`     |
| `@/components/AuthParamsEditor.vue`       | `@/components/http-params/AuthParamsEditor.vue`     |
| `@/components/BodyParamsEditor.vue`       | `@/components/http-params/BodyParamsEditor.vue`     |
| `@/components/HeadersEditor.vue`          | `@/components/http-params/HeadersEditor.vue`        |
| `@/components/QueryParamsEditor.vue`      | `@/components/http-params/QueryParamsEditor.vue`    |
| `@/components/UrlFieldSelector.vue`       | `@/components/http-params/UrlFieldSelector.vue`     |
| `@/components/InputVariablesEditor.vue`   | `@/components/variables/InputVariablesEditor.vue`   |
| `@/components/InputVariableItem.vue`      | `@/components/variables/InputVariableItem.vue`      |
| `@/components/InputVariablesDialog.vue`   | `@/components/variables/InputVariablesDialog.vue`   |
| `@/components/InputNodeVariableItem.vue`  | `@/components/variables/InputNodeVariableItem.vue`  |
| `@/components/OutputVariablesEditor.vue`  | `@/components/variables/OutputVariablesEditor.vue`  |
| `@/components/OutputVariableItem.vue`     | `@/components/variables/OutputVariableItem.vue`     |
| `@/components/OutputPropertiesEditor.vue` | `@/components/variables/OutputPropertiesEditor.vue` |
| `@/components/OutputPropertyItem.vue`     | `@/components/variables/OutputPropertyItem.vue`     |
| `@/components/OutputTypeEditor.vue`       | `@/components/variables/OutputTypeEditor.vue`       |
| `@/components/OutputTypeItem.vue`         | `@/components/variables/OutputTypeItem.vue`         |
| `@/components/ConditionRuleEditor.vue`    | `@/components/rules/ConditionRuleEditor.vue`        |
| `@/components/SwitchRuleEditor.vue`       | `@/components/rules/SwitchRuleEditor.vue`           |
| `@/components/UpstreamNodeSelector.vue`   | `@/components/selectors/UpstreamNodeSelector.vue`   |
| `@/components/ValueSourceSelector.vue`    | `@/components/selectors/ValueSourceSelector.vue`    |
| `@/components/LogPanel.vue`               | `@/components/logs-info/LogPanel.vue`               |
| `@/components/LogDrawer.vue`              | `@/components/logs-info/LogDrawer.vue`              |
| `@/components/LogDetailDialog.vue`        | `@/components/logs-info/LogDetailDialog.vue`        |
| `@/components/ExecutionInfoDialog.vue`    | `@/components/logs-info/ExecutionInfoDialog.vue`    |

## 六、注意事项

1. **相对导入更新**: 组件内部的相对导入也需要更新（如 `./xxx` 改为 `../xxx`）
2. **循环依赖检查**: 移动后检查是否存在循环依赖
3. **索引文件**: 可考虑为每个目录添加 `index.ts` 导出文件，简化导入路径
