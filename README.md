# XFlow

可视化工作流编辑器，提供工作流的创建、编辑、执行和监控功能。

## 项目概述

XFlow 是一款基于 Web 的可视化工作流编辑器，支持通过拖拽方式构建业务流程。工作流由多种节点组成，包括开始节点、结束节点、HTTP 请求节点、条件节点、延时节点等，可灵活满足复杂业务场景的需求。

### 主要功能

- **可视化流程编辑**：基于 Logicflow 提供直观的节点拖拽编排体验
- **多种节点类型**：支持开始、结束、HTTP 请求、条件分支、延时、序列化/反序列化等节点
- **实时执行监控**：实时查看工作流执行进度和节点日志
- **变量管理**：支持输入变量、输出变量和全局变量
- **历史版本管理**：自动保存工作流快照，支持版本回溯
- **操作日志审计**：完整记录工作流操作行为

### 技术栈

#### 前端

- Vue 3 + TypeScript + Vite
- Logicflow（流程图编辑引擎）
- TailwindCSS + shadcn/ui（UI 组件库）
- Monaco Editor（代码编辑器）
- Pinia（状态管理）

#### 后端

- NestJS + TypeScript
- Prisma ORM
- MariaDB（数据库）
- Axios（HTTP 客户端）

## 环境要求

- **Node.js**: >= 18.x
- **pnpm**: >= 8.x
- **MariaDB**: >= 10.6.x
- **Git**: >= 2.x

## 安装步骤

### 1. 克隆项目

```bash
git clone https://gitee.com/xuyijie_xu/workflow.git
cd workflow
```

### 2. 安装前端依赖

```bash
pnpm install
```

### 3. 安装后端依赖

```bash
cd backend
pnpm install
```

### 4. 配置环境变量

后端环境变量文件：

```bash
cd backend
cp .env.example .env
```

根据实际情况修改 `.env` 文件中的数据库连接等配置。

### 5. 初始化数据库

```bash
cd backend
pnpm prisma migrate dev
pnpm prisma generate
```

## 快速开始

### 启动开发服务器

**前端开发服务器**：

```bash
pnpm run dev
```

前端服务启动后访问 `http://localhost:5173`

**后端开发服务器**：

```bash
cd backend
pnpm run start:dev
```

后端服务启动后访问 `http://localhost:3000`

### 基本操作流程

1. **创建工作流**：点击新建按钮创建空白工作流
2. **添加节点**：从左侧节点库拖拽节点到画布
3. **配置节点**：点击节点配置其参数
4. **连接节点**：拖拽节点边缘创建连接线
5. **执行工作流**：点击运行按钮执行工作流
6. **查看日志**：在日志面板查看执行详情

## 项目目录结构

```
test-node-red/
├── src/                          # 前端源代码
│   ├── api/                      # API 客户端封装
│   ├── assets/                   # 静态资源
│   ├── components/               # Vue 组件
│   │   ├── flow/                 # 流程编辑器相关组件
│   │   ├── http-params/          # HTTP 参数配置组件
│   │   ├── logs-info/            # 日志展示组件
│   │   ├── node-config/          # 节点配置组件
│   │   ├── rules/                # 规则编辑组件
│   │   ├── selectors/            # 选择器组件
│   │   └── ui/                   # 基础 UI 组件
│   ├── App.vue                   # 根组件
│   └── main.ts                   # 应用入口
│
├── backend/                      # 后端源代码
│   ├── prisma/                   # Prisma ORM 配置
│   │   ├── migrations/           # 数据库迁移文件
│   │   └── schema.prisma         # 数据模型定义
│   ├── src/
│   │   ├── common/               # 公共模块
│   │   │   ├── annotations/      # 装饰器定义
│   │   │   ├── aspect/           # AOP 切面
│   │   │   ├── decorators/       # 自定义装饰器
│   │   │   ├── dto/              # 公共 DTO
│   │   │   ├── filters/         # 异常过滤器
│   │   │   ├── http-client/      # HTTP 客户端封装
│   │   │   ├── interceptors/     # 拦截器
│   │   │   ├── interfaces/      # 公共接口定义
│   │   │   ├── middleware/       # 中间件
│   │   │   ├── services/         # 公共服务
│   │   │   ├── types/           # 类型定义
│   │   │   └── utils/           # 工具函数
│   │   ├── modules/              # 业务模块
│   │   │   ├── operate-log/     # 操作日志模块
│   │   │   ├── workflow/        # 工作流核心模块
│   │   │   ├── workflow-execution/    # 工作流执行模块
│   │   │   ├── workflow-execution-log/ # 执行日志模块
│   │   │   ├── workflow-snapshot/     # 工作流快照模块
│   │   │   ├── workflow-status-history/ # 状态历史模块
│   │   │   └── workflow-version/       # 版本管理模块
│   │   ├── prisma/              # Prisma 服务模块
│   │   ├── app.module.ts        # 根模块
│   │   └── main.ts              # 应用入口
│   ├── test/                     # E2E 测试文件
│   └── scripts/                  # 脚本文件
│
├── e2e/                          # 端到端测试
│   ├── fixtures/                # 测试 fixtures
│   ├── pages/                   # 页面对象
│   └── specs/                   # 测试用例
│
├── .env.development            # 前端开发环境变量
├── .env.production             # 前端生产环境变量
├── package.json                # 前端项目配置
├── playwright.config.ts        # Playwright 配置
└── pnpm-lock.yaml              # pnpm 锁文件
```

### 后端模块说明

| 模块                      | 说明                                            |
| ------------------------- | ----------------------------------------------- |
| `workflow`                | 工作流核心模块，包含节点执行器注册、工作流 CRUD |
| `workflow-execution`      | 工作流执行模块，负责工作流的实际执行和进度跟踪  |
| `workflow-execution-log`  | 执行日志模块，记录节点级别的执行详情            |
| `workflow-snapshot`       | 快照模块，保存工作流的历史版本                  |
| `workflow-version`        | 版本管理模块，管理工作流的版本流转              |
| `workflow-status-history` | 状态历史模块，记录工作流状态变更                |
| `operate-log`             | 操作日志模块，记录用户操作行为                  |

## 贡献指南

### 开发规范

- **命名规范**：
  - 变量/函数：`camelCase`
  - 组件：`PascalCase`
  - 常量：`SNAKE_CASE`
- **代码格式**：2 空格缩进，运算符两侧空格，逗号后空格
- **提交语言**：代码注释和提交信息使用中文

### 分支管理

- `main`：稳定分支，用于发布
- `develop`：开发分支
- Feature 分支：`feature/<功能名>`
- Fix 分支：`fix/<问题名>`

### Commit 规范

```
<type>: <subject>

<body>
```

Type 类型：

- `feat`：新功能
- `fix`：问题修复
- `docs`：文档更新
- `style`：代码格式
- `refactor`：重构
- `test`：测试
- `chore`：构建/工具

### Pull Request 流程

1. Fork 仓库并创建 Feature 分支
2. 完成开发并确保测试通过
3. 提交 Pull Request
4. 通过 Code Review 后合并

### 测试要求

- 所有新功能需包含单元测试
- 使用 Vitest 进行前端单元测试
- 使用 Jest 进行后端单元测试
- 使用 Playwright 进行端到端测试
- 测试覆盖率目标：总体 80% 以上

## 常用命令

### 前端

```bash
pnpm run dev          # 启动开发服务器
pnpm run build        # 构建生产版本
pnpm run test         # 运行单元测试
pnpm run test:watch   # 监听模式运行测试
pnpm run test:e2e     # 运行端到端测试
pnpm run lint         # 代码检查
pnpm run lint:fix     # 自动修复代码规范
pnpm run typecheck    # 类型检查
```

### 后端

```bash
cd backend
pnpm run start:dev        # 启动开发服务器
pnpm run build           # 构建
pnpm run test            # 运行单元测试
pnpm run lint            # 代码检查
pnpm prisma studio       # 打开 Prisma Studio
pnpm prisma migrate:dev  # 运行数据库迁移
```
