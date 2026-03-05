# HTTP请求节点参数配置优化设计 Spec

## Why
当前HTTP请求节点的鉴权参数、请求头参数和请求体参数三个核心配置项采用垂直堆叠的表格布局，存在空间拥挤、参数组织混乱、交互体验不佳等问题，严重影响用户配置效率和体验。

## What Changes
- 采用Tabs标签页组件重构三个配置项的布局，避免垂直堆叠拥挤
- 使用Collapsible折叠面板实现参数逻辑分组
- 增强鉴权参数编辑器：按位置分组、添加常用认证预设
- 增强请求头编辑器：优化预设请求头交互、添加分组功能
- 增强请求体编辑器：添加内容类型选择、支持多种格式
- 统一三个编辑器的视觉风格和交互模式
- 添加响应式布局支持

## Impact
- Affected specs: HTTP请求节点配置能力
- Affected code:
  - `src/components/AuthParamsEditor.vue` - 鉴权参数编辑器
  - `src/components/HeadersEditor.vue` - 请求头编辑器
  - `src/components/BodyParamsEditor.vue` - 请求体编辑器
  - `src/components/NodeConfig.vue` - 节点配置面板（集成新布局）
  - `src/types/model/node.ts` - 可能需要扩展类型定义

## ADDED Requirements

### Requirement: 标签页布局容器
系统 SHALL 提供标签页布局容器组件，用于组织HTTP请求节点的三个参数配置区域。

#### Scenario: 标签页切换
- **WHEN** 用户点击不同标签页
- **THEN** 系统平滑切换显示对应的参数配置区域
- **AND** 保持各标签页内的编辑状态

#### Scenario: 标签页状态持久
- **WHEN** 用户在标签页间切换
- **THEN** 已编辑的参数值不丢失
- **AND** 验证错误状态保持

### Requirement: 鉴权参数分组展示
系统 SHALL 按参数位置（Header/Query）对鉴权参数进行分组展示。

#### Scenario: 按位置分组
- **WHEN** 用户查看鉴权参数配置
- **THEN** 系统将参数按Header位置和Query位置分组展示
- **AND** 每个分组可独立折叠/展开

#### Scenario: 常用认证预设
- **WHEN** 用户需要添加常见认证方式
- **THEN** 系统提供Bearer Token、Basic Auth、API Key等预设模板
- **AND** 选择预设后自动填充对应参数结构

### Requirement: 请求头参数优化
系统 SHALL 优化请求头参数的展示和交互体验。

#### Scenario: 预设请求头分组
- **WHEN** 用户查看请求头配置
- **THEN** 系统将预设请求头和自定义请求头分组展示
- **AND** 预设请求头使用折叠面板收纳

#### Scenario: 快速添加预设
- **WHEN** 用户点击添加预设请求头
- **THEN** 系统显示预设请求头列表供选择
- **AND** 选择后自动添加到配置列表

### Requirement: 请求体参数优化
系统 SHALL 支持多种请求体内容类型配置。

#### Scenario: 内容类型选择
- **WHEN** 用户配置请求体参数
- **THEN** 系统提供JSON、Form-Data、x-www-form-urlencoded等内容类型选择
- **AND** 根据选择展示对应的配置界面

#### Scenario: JSON格式配置
- **WHEN** 用户选择JSON内容类型
- **THEN** 系统展示键值对配置界面
- **AND** 支持嵌套对象配置

### Requirement: 响应式布局
系统 SHALL 确保参数配置界面在不同屏幕尺寸下良好展示。

#### Scenario: 小屏幕适配
- **WHEN** 屏幕宽度小于640px
- **THEN** 表格布局转换为卡片式布局
- **AND** 操作按钮保持可点击

#### Scenario: 大屏幕优化
- **WHEN** 屏幕宽度大于1024px
- **THEN** 充分利用空间展示更多参数信息
- **AND** 参数列表可滚动查看

### Requirement: 统一视觉风格
系统 SHALL 为三个参数编辑器提供统一的视觉风格。

#### Scenario: 一致的卡片样式
- **WHEN** 用户查看任一参数配置区域
- **THEN** 系统使用统一的卡片样式、间距和色彩
- **AND** 交互反馈保持一致

#### Scenario: 清晰的视觉层次
- **WHEN** 参数配置项较多时
- **THEN** 系统通过间距、分隔线、背景色区分不同层级
- **AND** 重要操作按钮突出显示

## MODIFIED Requirements

### Requirement: 参数表格布局优化
系统 SHALL 优化参数表格的列宽分配和内容展示方式。

**原有实现**：表格列宽固定，内容拥挤
**修改后**：
- 动态调整列宽比例
- 参数名支持完整显示
- 值配置区域占据更多空间
- 操作列紧凑显示

## REMOVED Requirements
无移除的需求。
