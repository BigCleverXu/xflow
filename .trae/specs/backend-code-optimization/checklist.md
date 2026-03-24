# Checklist

## 环境与依赖
- [ ] eventemitter2 冗余依赖已移除

## CORS 安全配置
- [ ] main.ts CORS 配置已优化
- [ ] 生产环境域名限制已实现

## 日志输出统一
- [ ] 所有 console.log 已替换为 Logger
- [ ] 所有 console.warn 已替换为 Logger
- [ ] 所有 console.error 已替换为 Logger

## 魔法字符串替换
- [ ] WorkflowStatus 枚举已完善
- [ ] 'draft' 字符串已替换为枚举
- [ ] 'published' 字符串已替换为枚举
- [ ] 其他魔法字符串已替换

## PrismaService 优化
- [ ] findUniqueWithSoftDelete 泛型方法已优化
- [ ] 类型安全已增强

## 健康检查
- [ ] HealthController 已创建
- [ ] /health 端点已添加

## 验证
- [ ] pnpm run lint 通过
- [ ] pnpm run typecheck 通过
- [ ] pnpm run test 通过
