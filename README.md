# Workflow 工作流管理系统

一个基于 Vue 3 + TypeScript + NestJS 的全栈工作流管理系统。

## 项目结构

```
workflow/
├── backend/          # NestJS 后端服务
│   ├── docs/         # 后端文档
│   ├── src/          # 源代码
│   └── scripts/      # 脚本工具
└── frontend/         # Vue 3 前端应用（待开发）
```

## 技术栈

### 后端
- **框架**: NestJS 10
- **数据库**: MariaDB (Prisma ORM)
- **HTTP客户端**: Axios + axios-retry
- **消息队列**: 内置事件系统

### 前端
- **框架**: Vue 3 + TypeScript
- **构建工具**: Vite
- **UI组件**: shadcn-vue
- **流程图**: LogicFlow

## 核心依赖

### 后端依赖
- `axios` - HTTP 客户端
- `axios-retry` - HTTP 请求重试策略
- `@prisma/client` - 数据库 ORM
- `@nestjs/swagger` - API 文档生成

## 文档

- [后端 API 文档](./backend/docs/API.md)
- [HTTP 客户端配置说明](./backend/docs/http-client.md)
- [性能优化说明](./backend/docs/performance-optimization.md)

## 开发指南

详细的项目配置和开发规范请参考 [项目规则文档](./.trae/rules/project.md)。

## 快速开始

```bash
# 安装依赖
pnpm install

# 启动后端开发服务
cd backend
pnpm run start:dev

# 运行测试
pnpm run test

# 代码检查
pnpm run lint
```

## 许可证

UNLICENSED
