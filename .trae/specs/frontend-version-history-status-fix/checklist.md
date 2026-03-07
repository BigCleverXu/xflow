# 前端版本状态历史状态支持修复检查清单

## 类型定义

- [x] `VersionStatus` 类型包含 `'draft' | 'published' | 'history'` 三个状态

## 状态映射

- [x] `versionStatusMap` 包含 `history` 状态映射
- [x] `history` 状态显示为"历史"标签
- [x] `history` 状态使用正确的颜色变体

## 显示验证

- [x] 历史版本在版本选择器中正确显示"历史"标签
- [x] 历史版本标签颜色与草稿状态区分
- [x] 发布新版本后，旧版本正确显示为"历史"状态
