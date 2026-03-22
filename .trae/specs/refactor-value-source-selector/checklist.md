# Checklist

## Props 定义验证

- [x] ValueSourceMode 类型枚举正确 (`simple` | `node` | `rich`)
- [x] mode Props 默认为 'simple'
- [x] 移除了 enableTemplate 和 useNodeInput Props
- [x] Props 文档注释完整

## 计算属性验证

- [x] 移除了 isBooleanType, isNumberType, shouldShowBooleanSelect, shouldShowNumberInput
- [x] 新增 isFixedValue 计算属性正确
- [x] 新增 showBooleanSelect 计算属性正确
- [x] 新增 showNumberInput 计算属性正确
- [x] 新增 showTextInput 计算属性正确
- [x] 新增 showNodeSelector 计算属性正确
- [x] 新增 showRichEditor 计算属性正确

## 模板结构验证

- [x] 三种模式都能正确渲染
- [x] 模式切换按钮功能正常
- [x] simple 模式显示普通输入框
- [x] node 模式显示节点选择器
- [x] rich 模式显示 NodeRefEditor

## 父组件更新验证

- [x] 所有使用 ValueSourceSelector 的父组件无需更新（默认模式即满足需求）
- [x] 功能与重构前保持一致

## 类型检查验证

- [x] pnpm run typecheck 通过
- [x] pnpm run lint 通过
- [x] pnpm run test 通过（21个测试全部通过）
