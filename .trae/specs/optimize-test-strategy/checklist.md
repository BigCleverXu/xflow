# Checklist

## 覆盖率配置

- [x] vitest.config.ts 排除了 src/components/ui/** 目录
- [x] 运行覆盖率检查时 UI 组件不计入统计
- [x] 排除 UI 组件后业务逻辑覆盖率达到 80% 以上

## workflow.service.ts 重构

- [x] execute 方法拆分为多个独立函数
- [x] executeWithProgress 方法复用提取的函数
- [x] 提取的函数具有清晰的单一职责
- [x] 重构后原有功能保持不变

## 单元测试

- [x] validateWorkflowDefinition 函数有单元测试
- [x] validateInputVariables 函数有单元测试
- [x] prepareStartOutput 函数有单元测试
- [x] buildNodeMaps 函数有单元测试
- [x] checkDependencies 函数有单元测试
- [x] executeWithRetry 函数有单元测试
- [x] executeWithTimeout 函数有单元测试
- [x] 所有新增测试通过

## UI 组件测试

- [x] E2E 测试框架已配置（Playwright 或 Cypress）
- [x] FlowEditor 组件有集成测试
- [x] NodeConfig 组件有集成测试
- [x] InputVariablesEditor 组件有集成测试
- [x] E2E 测试全部通过

## 整体验证

- [x] 前端所有测试通过
- [x] 后端所有测试通过
- [x] 代码符合 lint 规范
- [x] 类型检查通过
