# 后端项目绝对路径引入重构规范

## Why
当前后端项目中存在大量相对路径引入（如 `../` 或 `./`），这导致代码可读性差、维护困难，且在文件移动时需要修改大量引入路径。通过统一使用绝对路径引入，可以提高代码的可维护性和可读性，同时确保 IDE 能够正确解析路径。

## What Changes
- 将所有 TypeScript 文件中的相对路径引入改为绝对路径引入（使用 `@/` 前缀）
- 更新 Jest 配置以支持绝对路径解析
- 确保 ESLint 和 TypeScript 配置正确支持绝对路径
- **BREAKING**: 所有相对路径引入将被替换为绝对路径引入

## Impact
- Affected specs: 所有后端模块的引入方式
- Affected code: 
  - `/backend/src/` 下所有 TypeScript 文件
  - `/backend/jest.config.js`
  - `/backend/tsconfig.json`（已配置，无需修改）

## ADDED Requirements

### Requirement: 绝对路径引入格式
系统 SHALL 使用 `@/` 作为绝对路径前缀，映射到 `src/` 目录。

#### Scenario: 同一模块内的文件引入
- **WHEN** 引入同一模块内的文件
- **THEN** 使用 `@/modules/<module-name>/<file>` 格式

#### Scenario: 引入公共模块
- **WHEN** 引入 common 目录下的公共模块
- **THEN** 使用 `@/common/<path>/<file>` 格式

#### Scenario: 引入 Prisma 模块
- **WHEN** 引入 Prisma 相关服务
- **THEN** 使用 `@/prisma/<file>` 格式

### Requirement: Jest 配置支持
系统 SHALL 配置 Jest 正确解析绝对路径。

#### Scenario: 运行单元测试
- **WHEN** 执行 `pnpm run test`
- **THEN** 所有测试能够正确解析 `@/` 路径别名

### Requirement: IDE 路径解析
系统 SHALL 确保 IDE 能够正确解析绝对路径。

#### Scenario: IDE 跳转功能
- **WHEN** 在 IDE 中点击 `@/` 开头的引入路径
- **THEN** 能够正确跳转到对应文件

### Requirement: 构建验证
系统 SHALL 确保构建过程正确处理绝对路径。

#### Scenario: 生产构建
- **WHEN** 执行 `pnpm run build`
- **THEN** 构建成功且无路径解析错误

## MODIFIED Requirements

### Requirement: 文件引入规范
所有 TypeScript 文件 SHALL 使用绝对路径引入，不再使用相对路径引入。

**原有格式**:
```typescript
import { SomeService } from '../some-module/some.service';
import { Helper } from '../../common/utils/helper';
```

**修改后格式**:
```typescript
import { SomeService } from '@/modules/some-module/some.service';
import { Helper } from '@/common/utils/helper';
```

## REMOVED Requirements

### Requirement: 相对路径引入
**Reason**: 统一使用绝对路径引入，提高代码可维护性
**Migration**: 所有相对路径引入将被替换为对应的绝对路径引入
