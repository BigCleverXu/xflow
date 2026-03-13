# HTTP请求参数选项卡功能规格

## Why
当前HTTP请求节点配置中，用户无法独立配置URL查询参数(Query Parameters)。虽然鉴权参数支持query位置，但那是专门用于认证的参数，普通请求参数需要单独的配置入口。添加独立的"请求参数"选项卡可以让用户更清晰地管理和配置URL查询参数。

## What Changes
- 在`HttpParamsConfig.vue`中添加新的"请求参数"选项卡，与现有"鉴权参数"、"请求头"、"请求体"选项卡并列展示
- 创建新的`QueryParamsEditor.vue`组件，采用表格形式实现参数编辑
- 添加`QueryParamMapping`类型定义
- 更新后端执行器以支持独立的查询参数配置
- 更新相关Schema验证

## Impact
- Affected specs: HTTP请求节点配置能力
- Affected code:
  - `src/components/HttpParamsConfig.vue` - 添加新选项卡
  - `src/components/QueryParamsEditor.vue` - 新建组件
  - `src/types/model/node.ts` - 添加类型定义
  - `src/schemas/httpParamsSchema.ts` - 添加Schema
  - `backend/src/modules/workflow/executors/nodes/http-node.executor.ts` - 支持查询参数

## ADDED Requirements

### Requirement: 请求参数选项卡
系统应提供独立的"请求参数"选项卡，用于配置HTTP请求的URL查询参数。

#### Scenario: 选项卡展示
- **WHEN** 用户打开HTTP请求节点配置面板
- **THEN** 系统应显示四个选项卡：鉴权参数、请求参数、请求头、请求体

#### Scenario: 选项卡布局
- **WHEN** 用户查看选项卡列表
- **THEN** 选项卡应采用4列网格布局，每个选项卡宽度均等

### Requirement: 请求参数表格
请求参数选项卡内容应采用表格形式展示，包含参数名称、参数值和操作三列。

#### Scenario: 表格列定义
- **WHEN** 用户查看请求参数表格
- **THEN** 表格应包含以下列：
  - 参数名称（宽度约30%）
  - 参数值（宽度约60%）
  - 操作（宽度约10%，居中对齐）

#### Scenario: 空状态展示
- **WHEN** 请求参数列表为空
- **THEN** 显示提示文本"暂无请求参数，点击上方按钮添加"

### Requirement: 动态添加参数
用户应能够动态添加新的请求参数行。

#### Scenario: 添加参数操作
- **WHEN** 用户点击"添加参数"按钮
- **THEN** 系统应在表格末尾添加一个新的空参数行
- **AND** 新参数行的默认值为：参数名称为空，参数值类型为固定值，参数值为空

### Requirement: 动态删除参数
用户应能够删除已有的请求参数行。

#### Scenario: 删除参数操作
- **WHEN** 用户点击某参数行的删除按钮
- **THEN** 系统应移除该参数行
- **AND** 表格自动更新显示

### Requirement: 参数值来源选择
参数值应支持固定值输入或引用上游节点输出。

#### Scenario: 固定值输入
- **WHEN** 用户选择"固定值"类型
- **THEN** 显示文本输入框，用户可输入任意字符串作为参数值

#### Scenario: 节点引用
- **WHEN** 用户选择"节点引用"类型
- **THEN** 显示节点选择器和字段路径选择器
- **AND** 用户可选择上游节点及其输出字段作为参数值来源

### Requirement: 参数名称验证
参数名称应进行格式验证。

#### Scenario: 空值验证
- **WHEN** 用户输入的参数名称为空
- **THEN** 显示错误提示"参数key不能为空"

#### Scenario: 格式验证
- **WHEN** 用户输入的参数名称不符合规范
- **THEN** 显示错误提示"只能以字母或下划线开头，且只能包含字母、数字、下划线或连字符"

#### Scenario: 重复验证
- **WHEN** 用户输入的参数名称与其他参数重复
- **THEN** 显示错误提示"参数名重复"

### Requirement: 响应式设计
请求参数编辑器应支持桌面端和移动端响应式布局。

#### Scenario: 桌面端布局
- **WHEN** 屏幕宽度大于等于sm断点
- **THEN** 显示表格布局，参数名称和值在同一行

#### Scenario: 移动端布局
- **WHEN** 屏幕宽度小于sm断点
- **THEN** 显示卡片式布局，每个参数占用一个卡片区域

### Requirement: 后端执行支持
后端执行器应正确处理请求参数并附加到URL上。

#### Scenario: 参数附加到URL
- **WHEN** HTTP请求执行时存在请求参数
- **THEN** 系统应将参数以URL编码格式附加到请求URL的查询字符串中

#### Scenario: 参数值解析
- **WHEN** 参数值类型为节点引用
- **THEN** 系统应从上游节点输出中获取对应值

#### Scenario: 与现有query参数合并
- **WHEN** 同时存在鉴权参数(query位置)和请求参数
- **THEN** 两类参数应合并到同一个查询字符串中
