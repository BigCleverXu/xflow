# 全局组件标准化 Spec

## Why
当前项目中存在组件使用不一致的问题：部分地方使用了原生HTML元素（如`<button>`、内联SVG图标）而非标准化的UI组件，导致视觉风格不统一、维护成本增加。需要统一使用shadcn-vue组件库和lucide图标库，确保整个应用的视觉一致性和可维护性。

## What Changes
- 将所有原生`<button>`元素替换为shadcn-vue的Button组件
- 将所有内联SVG图标替换为lucide-vue-next图标库中的图标
- 统一Input组件的type="number"用法，确保一致性
- 创建组件使用文档和最佳实践指南
- 建立组件标准化检查机制

## Impact
- Affected specs: 组件系统、UI规范
- Affected code: 
  - `src/components/NodeConfig.vue` - 替换原生button元素
  - `src/components/HeadersEditor.vue` - 替换内联SVG图标
  - `src/components/OutputVariableItem.vue` - 替换原生button元素
  - `src/components/InputVariableItem.vue` - 替换原生button元素
  - `src/components/OutputPropertyItem.vue` - 替换原生button元素
  - `src/components/SwitchRuleEditor.vue` - 替换原生button元素
  - `src/components/InputVariablesDialog.vue` - 替换原生button元素
  - `src/components/UrlFieldSelector.vue` - 替换原生button元素
  - `src/components/UpstreamNodeSelector.vue` - 替换原生button元素
  - `src/components/ValueSourceSelector.vue` - 替换原生button元素
  - `src/components/ConditionRuleEditor.vue` - 替换原生button元素
  - `src/components/ui/monaco-editor/MonacoEditor.vue` - 替换原生button元素
  - `src/components/LogDrawer.vue` - 替换原生button元素
  - `src/nodes/base/BaseNodeView.ts` - 替换内联SVG图标

## ADDED Requirements

### Requirement: 按钮组件标准化
所有按钮元素必须使用shadcn-vue的Button组件，确保统一的视觉风格和交互行为。

#### Scenario: 替换原生button元素
- **WHEN** 代码中存在原生`<button>`元素
- **THEN** 应替换为`<Button>`组件
- **AND** 使用适当的variant属性（default/destructive/outline/secondary/ghost/link）
- **AND** 使用适当的size属性（default/sm/lg/icon/icon-sm）

#### Scenario: 按钮样式一致性
- **WHEN** 使用Button组件
- **THEN** 应通过variant和size属性控制样式
- **AND** 不应添加自定义样式类覆盖组件默认样式
- **AND** 保持与设计系统一致的视觉效果

### Requirement: 图标组件标准化
所有图标必须使用lucide-vue-next图标库，确保统一的图标风格和尺寸规范。

#### Scenario: 替换内联SVG图标
- **WHEN** 代码中存在内联`<svg>`元素
- **THEN** 应替换为lucide-vue-next中的对应图标组件
- **AND** 使用统一的图标尺寸规范（w-3/h-3、w-4/h-4、w-5/h-5）
- **AND** 使用统一的颜色规范（text-gray-400、text-primary等）

#### Scenario: 图标导入规范
- **WHEN** 需要使用图标
- **THEN** 应从lucide-vue-next统一导入
- **AND** 在文件顶部集中导入所有需要的图标
- **AND** 使用具名导入而非默认导入

### Requirement: 输入组件标准化
所有输入字段必须使用shadcn-vue的Input组件，确保统一的表单体验。

#### Scenario: 文本输入字段
- **WHEN** 需要文本输入
- **THEN** 应使用Input组件
- **AND** 通过type属性指定输入类型（text/number等）
- **AND** 使用统一的尺寸规范（h-7/h-8/h-9）

#### Scenario: 数字输入字段
- **WHEN** 需要数字输入
- **THEN** 应使用Input组件并设置type="number"
- **AND** 使用v-model.number进行双向绑定
- **AND** 考虑未来创建专用的NumberInput组件

### Requirement: 组件导入标准化
建立统一的组件导入方式，提高代码可维护性。

#### Scenario: UI组件导入
- **WHEN** 需要使用UI组件
- **THEN** 应从`@/components/ui/[component-name]`导入
- **AND** 优先使用index.ts中的具名导出
- **AND** 避免直接导入单个.vue文件

#### Scenario: 图标导入
- **WHEN** 需要使用图标
- **THEN** 应从`lucide-vue-next`导入
- **AND** 在import语句中集中声明所有图标
- **AND** 按字母顺序排列图标名称

### Requirement: 组件使用文档
创建组件使用文档，指导开发者正确使用标准化组件。

#### Scenario: Button组件文档
- **WHEN** 开发者需要使用按钮
- **THEN** 应参考组件文档了解可用的variant和size选项
- **AND** 了解不同场景下的最佳实践
- **AND** 了解可访问性要求

#### Scenario: 图标使用文档
- **WHEN** 开发者需要使用图标
- **THEN** 应参考lucide.dev/icons查找可用图标
- **AND** 了解图标尺寸和颜色的使用规范
- **AND** 了解如何选择语义化的图标

## MODIFIED Requirements

### Requirement: 组件样式规范
增强组件样式规范，确保所有组件使用统一的样式类。

**原有规范**：
- 使用Tailwind CSS进行样式设计
- 遵循设计系统的颜色和尺寸规范

**修改后规范**：
- 优先使用组件的variant和size属性控制样式
- 仅在必要时添加自定义样式类
- 禁止覆盖组件的核心样式（如边框、圆角、阴影等）
- 保持与设计系统一致的间距和布局

### Requirement: 代码审查检查项
在代码审查中增加组件标准化检查项。

**原有检查项**：
- 代码风格符合规范
- 功能实现正确

**修改后检查项**：
- 代码风格符合规范
- 功能实现正确
- 使用标准化的UI组件（Button、Input等）
- 使用lucide-vue-next图标
- 组件导入方式正确

## REMOVED Requirements

### Requirement: 内联SVG图标使用
**Reason**: 内联SVG图标难以维护，且与设计系统不一致。
**Migration**: 将所有内联SVG替换为lucide-vue-next图标库中的对应图标。对于lucide中不存在的图标，考虑使用自定义图标组件或提交图标请求到lucide项目。

### Requirement: 原生button元素使用
**Reason**: 原生button元素样式不统一，且缺少设计系统的交互反馈。
**Migration**: 将所有原生button元素替换为shadcn-vue的Button组件，根据按钮功能选择合适的variant和size属性。
