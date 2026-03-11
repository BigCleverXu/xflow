# 日志详情弹窗一键复制功能 Spec

## Why
当前日志详情弹窗缺少复制功能，用户需要手动选择和复制日志内容，操作不便。添加一键复制功能可以提升用户排查问题时的效率，方便用户快速分享或记录日志信息。

## What Changes
- 在弹窗界面中添加"复制"按钮
- 点击按钮时将消息内容和元数据整合为结构化文本格式复制到剪贴板
- 添加复制成功/失败的视觉反馈
- 确保跨浏览器兼容性

## Impact
- Affected specs: 日志详情弹窗功能
- Affected code:
  - `src/components/LogDetailDialog.vue` - 添加复制按钮和复制逻辑

## ADDED Requirements

### Requirement: 复制按钮
系统 SHALL 在弹窗界面中提供复制按钮，方便用户一键复制日志信息。

#### Scenario: 显示复制按钮
- **WHEN** 弹窗打开并显示日志详情
- **THEN** 应在弹窗标题栏或内容区域显示复制按钮图标

#### Scenario: 复制按钮样式
- **WHEN** 用户查看弹窗
- **THEN** 复制按钮应与其他按钮风格一致，且不遮挡重要信息

### Requirement: 复制内容格式
系统 SHALL 将日志信息整合为结构化文本格式进行复制。

#### Scenario: 复制消息内容
- **WHEN** 用户点击复制按钮
- **THEN** 应复制日志的消息内容文本

#### Scenario: 复制元数据信息
- **WHEN** 日志包含元数据
- **THEN** 应将元数据以JSON格式包含在复制内容中

#### Scenario: 结构化格式输出
- **WHEN** 复制操作执行
- **THEN** 复制内容应包含：基础信息（日志ID、执行ID、级别、时间、节点ID、节点类型）、消息内容、扩展信息（如有）、元数据（如有），格式清晰易读

### Requirement: 复制反馈
系统 SHALL 提供复制操作的视觉反馈。

#### Scenario: 复制成功反馈
- **WHEN** 复制操作成功完成
- **THEN** 应显示成功提示（如toast通知）

#### Scenario: 复制失败处理
- **WHEN** 复制操作失败（如浏览器不支持或权限被拒绝）
- **THEN** 应显示失败提示，告知用户复制失败

### Requirement: 浏览器兼容性
系统 SHALL 确保复制功能在主流浏览器中正常工作。

#### Scenario: 现代浏览器支持
- **WHEN** 用户使用Chrome、Firefox、Safari、Edge等现代浏览器
- **THEN** 复制功能应正常工作

#### Scenario: 降级处理
- **WHEN** 浏览器不支持Clipboard API
- **THEN** 应使用备用方案（如document.execCommand）或提示用户手动复制

### Requirement: 弹窗交互保持
复制功能 SHALL 不影响弹窗的正常显示和交互功能。

#### Scenario: 复制后弹窗保持打开
- **WHEN** 用户执行复制操作
- **THEN** 弹窗应保持打开状态，不自动关闭

#### Scenario: 其他功能正常
- **WHEN** 添加复制功能后
- **THEN** 弹窗的关闭、折叠元数据等功能应正常工作
