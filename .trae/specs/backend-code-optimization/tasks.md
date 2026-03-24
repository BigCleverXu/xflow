# Tasks

## 第一阶段：环境与依赖优化

- [ ] Task 1: 移除冗余依赖 eventemitter2
  - [ ] 检查 package.json 中 eventemitter2 是否被直接使用
  - [ ] 从 package.json devDependencies 中移除

## 第二阶段：CORS 安全配置

- [ ] Task 2: 优化 CORS 配置，限制生产环境域名
  - [ ] 修改 main.ts 中的 CORS 配置
  - [ ] 添加 CORS_ALLOWED_ORIGINS 环境变量支持
  - [ ] 验证开发和生产环境行为

## 第三阶段：日志输出统一

- [ ] Task 3: 统一使用 Logger 替代 console
  - [ ] 查找所有使用 console.log/console.warn/console.error 的文件
  - [ ] 替换为 NestJS Logger
  - [ ] 验证日志输出正常

## 第四阶段：魔法字符串替换

- [ ] Task 4: 使用枚举替代魔法字符串
  - [ ] 创建或完善 WorkflowStatus 等枚举
  - [ ] 替换 service 中的 'draft'/'published' 等字符串
  - [ ] 运行测试验证

## 第五阶段：代码结构优化

- [ ] Task 5: 优化 PrismaService 软删除方法
  - [ ] 重构 findUniqueWithSoftDelete 使用泛型
  - [ ] 确保类型安全
  - [ ] 运行测试验证

## 第六阶段：健康检查

- [ ] Task 6: 添加健康检查端点
  - [ ] 创建 HealthController
  - [ ] 添加 /health 端点
  - [ ] 验证端点返回正常

## 第七阶段：验证

- [ ] Task 7: 运行完整测试
  - [ ] 运行 pnpm run lint
  - [ ] 运行 pnpm run typecheck
  - [ ] 运行 pnpm run test
  - [ ] 修复发现的问题

# Task Dependencies
- Task 2, 3, 4, 5, 6 可并行执行
- Task 7 依赖所有其他任务完成
