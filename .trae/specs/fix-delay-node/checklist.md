# Checklist

- [x] 延迟节点时间单位转换正确实现
  - [x] milliseconds 单位：timeout 值直接作为毫秒数
  - [x] seconds 单位：timeout × 1000 转换为毫秒
  - [x] minutes 单位：timeout × 60000 转换为毫秒
  - [x] 默认单位为 milliseconds（兼容旧配置）

- [x] 延迟节点超时逻辑正确实现
  - [x] 延迟节点执行超时时间 = 延迟毫秒数 + 5000ms 缓冲
  - [x] 超时时间下限为 10000ms
  - [x] 非延迟节点保持原有超时逻辑不变

- [x] 日志输出正确
  - [x] 延迟节点日志显示正确的延迟时间和单位信息
  - [x] 错误情况有清晰的错误信息

- [x] 测试验证
  - [x] 类型检查通过 (pnpm lint)
  - [x] 单元测试通过 (144 tests passed)
