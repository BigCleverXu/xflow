# Checklist

## Axios 实例封装
- [x] axios 包已安装并配置类型支持
- [x] axios 实例配置正确（baseURL、timeout、headers）
- [x] 请求拦截器正确添加 Authorization 和 Cache-Control 请求头
- [x] 响应拦截器正确解析响应数据
- [x] 响应拦截器正确处理错误响应
- [x] ApiResponse 类型兼容性保持

## 请求取消机制
- [x] 请求取消管理器实现完成
- [x] 重复请求取消逻辑工作正常
- [x] useRequestCancellation composable 实现完成
- [x] 手动取消请求方法可用

## 加载状态管理
- [x] 请求加载状态 store 实现完成
- [x] 拦截器自动管理加载状态
- [x] useLoading composable 可用

## 错误提示处理
- [x] 网络错误自动提示正常
- [x] 业务错误自动提示正常
- [x] 超时错误自动提示正常
- [x] 与现有 errorHandler 整合完成

## API 模块迁移
- [x] workflow.ts 迁移完成
- [x] workflow-version.ts 迁移完成
- [x] workflow-snapshot.ts 迁移完成
- [x] workflow-execution.ts 迁移完成
- [x] workflow-execution-log.ts 迁移完成
- [x] log.ts 迁移完成
- [x] 所有 API 模块接口签名保持不变

## 单元测试
- [x] axios 实例配置测试通过
- [x] 请求拦截器测试通过
- [x] 响应拦截器测试通过
- [x] 请求取消机制测试通过
- [x] 加载状态管理测试通过
- [x] 错误处理测试通过
- [x] API 模块测试通过

## 验证
- [x] 现有测试全部通过
- [x] lint 检查通过
- [x] typecheck 检查通过
- [x] 测试覆盖率达到 80% 以上
