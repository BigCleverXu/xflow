# UrlFieldSelector DOMPurify 优化 Spec

## Why
当前 UrlFieldSelector 组件使用 `innerHTML` 直接操作 DOM，存在 XSS 安全风险和可维护性问题。需要使用 DOMPurify 库进行安全的内容渲染，提升代码的可维护性和性能。

## What Changes
- 使用 DOMPurify.sanitize() 替代 innerHTML 直接赋值
- 添加类型定义确保 TypeScript 支持
- 实现适当的错误处理机制
- 移除 console.log 调试代码

## Impact
- Affected specs: UrlFieldSelector 组件
- Affected code: `src/components/http-params/UrlFieldSelector.vue`

## ADDED Requirements

### Requirement: DOMPurify 安全渲染
使用 DOMPurify.sanitize() 替代 innerHTML 直接操作 DOM，确保内容安全。

#### Scenario: 安全渲染内容
- **WHEN** 需要将 HTML 内容设置到编辑器
- **THEN** 使用 DOMPurify.sanitize() 进行消毒处理后再设置

### Requirement: 类型定义
确保 DOMPurify 使用时有正确的 TypeScript 类型支持。

#### Scenario: 类型安全
- **WHEN** 导入和使用 DOMPurify
- **THEN** 类型检查应通过，无 any 类型警告

## REMOVED Requirements

### Requirement: console.log 调试代码
移除 initEditorContent 中的 console.log 调试代码。

**Reason**: 生产环境不应包含调试代码
