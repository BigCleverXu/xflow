# Checklist

## UI组件
- [x] NumberField组件已成功安装到src/components/ui/number-field/
- [x] RetryCountField组件已创建并包含减号(-)和加号(+)按钮
- [x] 重试次数配置项已集成到HTTP节点配置面板
- [x] UI样式与现有界面风格一致

## 数值验证
- [x] 输入负数时显示错误提示
- [x] 输入非整数时显示错误提示
- [x] 输入有效非负整数时正常接受
- [x] 最小值限制为0

## 后端执行
- [x] HTTP请求失败时按配置次数执行重试
- [x] 重试次数为0时不执行重试
- [x] 重试成功时返回正确结果
- [x] 所有重试失败时返回最后一次错误
- [x] 重试日志正确记录

## 数据持久化
- [x] 重试次数配置值正确保存到节点属性
- [x] 重新打开节点配置时正确显示已保存的重试次数

## 测试覆盖
- [x] RetryCountField组件单元测试通过
- [x] HTTP执行器重试逻辑单元测试通过
- [x] 类型检查通过(pnpm run typecheck)
- [x] 代码规范检查通过(pnpm run lint)
- [x] 所有单元测试通过(pnpm run test)
