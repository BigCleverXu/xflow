# Checklist

## 前端项目配置
- [x] 前端项目已安装 ESLint 及相关依赖
- [x] 前端项目已创建 .eslintrc.cjs 配置文件
- [x] 前端 ESLint 配置支持 Vue 3 单文件组件解析
- [x] 前端 ESLint 配置支持 TypeScript 语法解析
- [x] 前端 ESLint 配置包含 @typescript-eslint/no-unused-vars 规则
- [x] 前端 package.json 包含 lint 命令
- [x] 前端 package.json 包含 lint:fix 命令
- [x] 前端 package.json 包含 typecheck 命令

## 后端项目配置
- [x] 后端 .eslintrc.js 已更新 @typescript-eslint/no-unused-vars 规则
- [x] 后端 @typescript-eslint/no-unused-vars 规则包含 varsIgnorePattern 配置
- [x] 后端 @typescript-eslint/no-unused-vars 规则包含 caughtErrorsIgnorePattern 配置
- [x] 后端 @typescript-eslint/no-unused-vars 规则包含 destructuredArrayIgnorePattern 配置
- [x] 后端 package.json 的 lint 命令支持 --fix 参数

## 规则验证
- [x] 未使用的导入能被正确检测并报告错误
- [x] 未使用的变量能被正确检测并报告错误
- [x] 未使用的函数参数能被正确检测并报告错误
- [x] 以下划线开头的参数被允许未使用
- [x] 以下划线开头的变量被允许未使用
- [x] 自动修复功能能正确移除未使用的导入
- [x] 错误信息包含文件路径、行号和问题描述

## 命令验证
- [x] 前端 `pnpm run lint` 命令能正常执行
- [x] 前端 `pnpm run lint:fix` 命令能正常执行并自动修复
- [x] 后端 `pnpm run lint` 命令能正常执行
- [x] 后端 lint 命令的 --fix 参数能正常工作
