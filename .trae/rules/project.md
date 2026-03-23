# 项目规则文档

## 1. 环境配置

- 安装依赖: `pnpm install`
- 开发启动: `pnpm run dev`
- 生产构建: `pnpm run build`
- 代码检查: `pnpm run lint`
- 测试: `pnpm run test`
- 检查代码规范 `pnpm run lint`
- 自动修复代码规范问题 `pnpm run lint:fix`
- 类型检查 `pnpm run typecheck`

## 2. 测试要求

- **测试类型**: 单元测试、集成测试、端到端测试
- **测试工具**: Jest + Vue Test Utils (单元测试)、Cypress (端到端测试)
- **测试规范**: 测试文件与被测试文件同目录，命名为 `*.spec.js` 或 `*.test.js`
- **覆盖率目标**: 总体80%以上，关键功能100%

## 3. 禁止使用的API

- **JavaScript**: eval()、with()、arguments.callee、document.write()、innerHTML直接赋值
- **Vue**: Vue.filter()、Vue.set()、Vue.delete()、this.$on/off/once
- **其他**: 未经授权的第三方库、废弃的浏览器API、内联样式和脚本、模板中直接调用方法、硬编码敏感信息

## 4. 代码风格

- **命名**: 变量/函数用小驼峰(camelCase)，组件用大驼峰(PascalCase)，常量用全大写加下划线(SNAKE_CASE)
- **格式**: 2空格缩进，每行不超过80字符，运算符两侧空格，逗号后空格，使用单引号

## 5. 相关文档

- **插件文档**: https://docs.logic-flow.cn/docs/#/zh/
- **UI文档**: https://www.shadcn-vue.com/docs/introduction

## 6. 图标使用规范

- **图标库**: 必须使用 [lucide-vue-next](https://lucide.dev/) 作为唯一图标库
- **文档链接**: https://lucide.dev/
- **使用规则**:
  - 禁止在代码中直接使用内联 SVG 元素渲染图标
  - 所有图标必须从 `lucide-vue-next` 导入对应的图标组件
  - 例如: `import { Plus, Trash2 } from 'lucide-vue-next'`
- **适用场景**: 所有需要图标的前端组件，包括但不限于按钮、菜单、提示等 UI 元素

## 7. VueUse 使用规范

### 优先使用 VueUse 的场景

- **剪贴板操作**: 使用 `useClipboard` 替代原生 `navigator.clipboard`
- **事件监听**: 使用 `useEventListener` 替代 `addEventListener`/`removeEventListener`
- **防抖/节流**: 使用 `useDebounceFn`/`useThrottleFn`
- **浏览器状态**: 使用 `useOnline`/`useNetwork` 等
- **DOM 操作**: 使用 `useResizeObserver`/`useScroll`/`useMouse` 等
- **状态管理**: 使用 `useLocalStorage`/`useSessionStorage`
