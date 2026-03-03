# Checklist

## 组件统一化
- [x] UpstreamNodeSelector 组件创建完成，包含完整的 Props 和 Events 定义
- [x] UpstreamNodeSelector 组件支持级联导航功能
- [x] UpstreamNodeSelector 组件实现展开与选择分离的交互逻辑
- [x] UpstreamNodeSelector 组件支持空状态显示
- [x] UpstreamNodeSelector 组件单元测试通过

## 组件重构
- [x] OutputVariableItem.vue 成功重构，使用 UpstreamNodeSelector 组件
- [x] UrlFieldSelector.vue 成功重构，使用 UpstreamNodeSelector 组件
- [x] SwitchRuleEditor.vue 成功重构，使用 UpstreamNodeSelector 组件
- [x] 所有重构后的组件功能正常，无回归问题

## 冗余代码清理
- [x] 未使用的方法已识别并删除
- [x] 未使用的类型定义已删除
- [x] 未使用的工具函数已删除
- [x] 未使用的导入语句已清理
- [x] 过时的测试用例已删除

## 测试验证
- [x] `pnpm run lint` 通过，无代码规范错误
- [x] `pnpm run test` 通过，所有单元测试成功
- [x] `pnpm run build` 成功，无构建错误
- [x] 手动测试所有上游节点选择器功能正常
- [x] 级联导航功能正常工作
- [x] 选择叶子节点功能正常工作
- [x] 展开子属性功能正常工作
- [x] 空状态显示正常

## 用户体验一致性
- [x] 所有使用上游节点选择器的组件具有一致的视觉风格
- [x] 所有使用上游节点选择器的组件具有一致的交互逻辑
- [x] 数据类型标签显示风格一致
