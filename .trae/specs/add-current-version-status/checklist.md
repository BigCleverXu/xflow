# 工作流列表添加最新版本状态字段检查清单

## 后端数据模型

- [x] Workflow 实体已添加 `currentVersionStatus` 字段
- [x] 数据库迁移脚本已创建并执行成功
- [x] DTO 类型定义已更新

## 后端业务逻辑

- [x] 创建新版本时 `currentVersionStatus` 更新为 `draft`
- [x] 发布版本时 `currentVersionStatus` 更新为 `published`
- [x] 事务一致性得到保证

## 前端类型定义

- [x] Workflow 接口已添加 `currentVersionStatus` 字段
- [x] 类型定义与后端一致

## 前端列表展示

- [x] 最新版本状态正确显示
- [x] 状态徽章样式正确（草稿/已发布/历史）

## 代码质量

- [x] lint 检查通过
- [x] TypeScript 类型检查通过
- [x] 代码符合项目编码规范
