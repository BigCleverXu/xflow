# Tasks - 后端安全防护策略实施

## 任务列表

- [x] Task 1: 依赖安装 - 安装安全防护相关依赖包
  - [x] SubTask 1.1: 安装 helmet、dompurify、@nestjs/throttler 等核心安全依赖
  - [x] SubTask 1.2: 安装开发依赖 eslint-plugin-security
  - [x] SubTask 1.3: 验证依赖安装成功

- [x] Task 2: 配置安全HTTP头部 (main.ts)
  - [x] SubTask 2.1: 集成Helmet中间件配置CSP等安全头部
  - [x] SubTask 2.2: 配置X-Frame-Options、X-Content-Type-Options等头部
  - [x] SubTask 2.3: 验证安全头部生效

- [x] Task 3: 配置请求频率限制 (app.module.ts)
  - [x] SubTask 3.1: 集成@nestjs/throttler模块
  - [x] SubTask 3.2: 配置全局默认限流策略 (100请求/分钟)
  - [x] SubTask 3.3: 为敏感端点配置更严格的限流
  - [x] SubTask 3.4: 添加限流异常处理

- [x] Task 4: 增强ValidationPipe配置
  - [x] SubTask 4.1: 添加forbidNonWhitelisted: true
  - [x] SubTask 4.2: 验证未知字段被正确拒绝

- [x] Task 5: 实现输入数据HTML转义机制
  - [x] SubTask 5.1: 创建sanitization服务封装DOMPurify
  - [x] SubTask 5.2: 创建全局转义拦截器
  - [x] SubTask 5.3: 对字符串类型输入应用转义处理
  - [x] SubTask 5.4: 验证XSS payload被正确转义

- [x] Task 6: 增强异常过滤器安全
  - [x] SubTask 6.1: 修改AllExceptionsFilter移除敏感堆栈信息
  - [x] SubTask 6.2: 修改HttpExceptionFilter添加安全头
  - [x] SubTask 6.3: 验证生产环境不泄露敏感信息

- [x] Task 7: 配置CSRF防护
  - [x] SubTask 7.1: 创建CSRF保护中间件
  - [x] SubTask 7.2: 配置csurf或自定义CSRF验证
  - [x] SubTask 7.3: 在Cookie中设置CSRF token
  - [x] SubTask 7.4: 验证CSRF攻击被正确拦截

- [x] Task 8: 添加安全lint规则
  - [x] SubTask 8.1: 配置eslint-plugin-security
  - [x] SubTask 8.2: 在package.json添加安全检查脚本
  - [x] SubTask 8.3: 验证规则正确检测安全问题

- [x] Task 9: 创建安全配置维护文档
  - [x] SubTask 9.1: 创建SECURITY.md安全配置指南
  - [x] SubTask 9.2: 更新.env.example添加安全相关配置
  - [x] SubTask 9.3: 建立安全测试检查清单

## 任务依赖关系

- Task 2 依赖 Task 1
- Task 3 依赖 Task 1
- Task 4 依赖 Task 1
- Task 5 依赖 Task 1
- Task 6 依赖 Task 1
- Task 7 依赖 Task 1, Task 6
- Task 8 依赖 Task 1
- Task 9 依赖 Task 2-8 全部完成

## 实施顺序

1. Task 1 (依赖安装)
2. Task 2, 3, 4, 5, 6, 8 可并行实施
3. Task 7 依赖前面的拦截器完成
4. Task 9 最后汇总文档
