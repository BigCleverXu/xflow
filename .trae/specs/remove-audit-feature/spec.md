# 移除审计功能 Spec

## Why
项目中存在审计(AUDIT)相关的功能残留，但该功能未被实际使用或需要。为了简化代码库、减少维护负担，需要彻底移除所有与审计相关的全局需求内容。

## What Changes
- 从数据库schema中移除 `LogCategory` 枚举的 `AUDIT` 值
- 从前端组件 `LogPanel.vue` 中移除所有审计相关的UI显示和逻辑
- 确保系统中不再有任何审计相关的残留代码

## Impact
- Affected specs: 日志系统功能
- Affected code:
  - `backend/prisma/schema.prisma` - LogCategory枚举
  - `src/components/LogPanel.vue` - 审计日志显示UI
  - 可能涉及的前端类型定义文件

## ADDED Requirements

### Requirement: 移除审计日志分类
系统 SHALL 不再支持审计(AUDIT)日志分类，所有日志分类仅保留 SYSTEM 和 EXECUTION 两种类型。

#### Scenario: 数据库枚举更新
- **WHEN** 数据库schema被更新
- **THEN** LogCategory枚举仅包含 SYSTEM 和 EXECUTION 两个值

#### Scenario: 前端日志面板更新
- **WHEN** 用户查看日志面板
- **THEN** 日志分类筛选器中不再显示"审计"选项
- **AND** 日志统计中不再显示审计日志数量

## REMOVED Requirements

### Requirement: 审计日志功能
**Reason**: 审计功能未被实际使用，属于冗余代码
**Migration**: 
- 现有数据库中可能存在的 AUDIT 类别日志记录需要处理（如存在）
- 前端不再显示审计相关UI元素

## Technical Details

### 数据库变更
```prisma
enum LogCategory {
  SYSTEM
  EXECUTION
  // AUDIT - 已移除
}
```

### 前端变更
移除 `LogPanel.vue` 中以下内容：
1. `LOG_CATEGORY_CONFIG` 对象中的 `AUDIT` 配置
2. `categoryOptions` 数组中的审计选项
3. 模板中显示审计日志数量的UI元素
