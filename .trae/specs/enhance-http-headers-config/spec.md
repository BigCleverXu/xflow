# HTTP请求节点请求头配置完善 Spec

## Why
HTTP请求节点当前使用JSON文本编辑器配置请求头，用户体验较差，需要手动输入JSON格式，容易出错且缺少常用请求头的预设选项。需要提供一个可视化的请求头编辑器，支持便捷添加、编辑、删除请求头键值对。

## What Changes
- 新增 `HeadersEditor.vue` 组件，提供可视化的请求头编辑界面
- 修改 `NodeConfig.vue`，为HTTP请求节点集成新的请求头编辑器
- 支持预设常用请求头选项（Content-Type、Authorization、Accept等）
- 支持自定义请求头键值对的添加、编辑、删除操作

## Impact
- Affected specs: HTTP请求节点配置功能
- Affected code: 
  - `src/components/HeadersEditor.vue` (新增)
  - `src/components/NodeConfig.vue` (修改)
  - `src/components/HeaderItem.vue` (新增)

## ADDED Requirements

### Requirement: 可视化请求头编辑器
系统应提供可视化的请求头编辑器组件，支持用户便捷配置HTTP请求头。

#### Scenario: 添加预设请求头
- **WHEN** 用户点击"添加请求头"按钮
- **THEN** 系统显示常用请求头预设列表（Content-Type、Authorization、Accept、User-Agent等）
- **AND** 用户选择预设后自动填充键名，用户只需填写值

#### Scenario: 添加自定义请求头
- **WHEN** 用户选择"自定义"选项
- **THEN** 系统提供键名和键值的输入框
- **AND** 用户可自由输入任意请求头键值对

#### Scenario: 编辑请求头
- **WHEN** 用户点击已存在的请求头项
- **THEN** 系统进入编辑模式
- **AND** 用户可修改键名和键值

#### Scenario: 删除请求头
- **WHEN** 用户点击请求头项的删除按钮
- **THEN** 系统移除该请求头配置

#### Scenario: 数据格式兼容
- **WHEN** 加载已有节点配置
- **THEN** 系统正确解析JSON格式的headers字符串
- **AND** 在编辑器中正确显示所有请求头

### Requirement: 常用请求头预设
系统应提供常用HTTP请求头的预设选项，方便用户快速配置。

#### Scenario: 预设请求头列表
- **GIVEN** 用户正在配置HTTP请求节点
- **WHEN** 用户添加请求头
- **THEN** 系统显示以下预设选项：
  - Content-Type（内容类型）
  - Authorization（认证信息）
  - Accept（接受类型）
  - User-Agent（用户代理）
  - Cache-Control（缓存控制）
  - Accept-Encoding（接受编码）
  - Accept-Language（接受语言）
  - 自定义（用户自定义）

#### Scenario: Content-Type预设值
- **WHEN** 用户选择Content-Type请求头
- **THEN** 系统提供常用值选项：
  - application/json
  - application/x-www-form-urlencoded
  - multipart/form-data
  - text/plain
  - text/html
  - application/xml

### Requirement: 请求头验证
系统应对请求头配置进行基本验证。

#### Scenario: 键名验证
- **WHEN** 用户输入请求头键名
- **THEN** 系统验证键名格式（不含特殊字符）
- **AND** 键名不能为空

#### Scenario: 重复键名检测
- **WHEN** 用户添加已存在的请求头键名
- **THEN** 系统提示键名重复警告
