# Tasks

## 阶段一：基础设施搭建
- [x] Task 1: 创建鉴权类型定义文件 - 在 `src/nodes/types.ts` 中添加鉴权相关类型定义
- [x] Task 2: 创建鉴权Provider接口 - 在 `src/nodes/auth/` 目录下创建 `AuthProvider` 接口和基础实现

## 阶段二：核心鉴权逻辑实现
- [x] Task 3: 实现Bearer Token鉴权Provider - 实现标准的Bearer Token鉴权逻辑
- [x] Task 4: 实现API Key鉴权Provider - 支持从header或query中获取API Key
- [x] Task 5: 实现Basic Auth鉴权Provider - 支持Basic Authentication
- [x] Task 6: 实现鉴权优先级管理器 - 处理header和query同时存在时的优先级逻辑

## 阶段三：HTTP节点集成
- [x] Task 7: 更新HTTP请求节点配置Schema - 在 `nodeConfigSchemas.ts` 中添加鉴权配置字段
- [x] Task 8: 修改httpRequestNode.ts - 在请求发送前集成鉴权逻辑
- [x] Task 9: 实现统一错误响应 - 添加鉴权失败的错误处理

## 阶段四：安全性增强
- [x] Task 10: 实现敏感信息脱敏 - 日志中不暴露token明文
- [x] Task 11: 实现重放攻击防护 - 添加时间戳验证机制

## 阶段五：测试验证
- [x] Task 12: 编写单元测试 - 测试各鉴权Provider
- [x] Task 13: 集成测试 - 测试HTTP节点鉴权流程
