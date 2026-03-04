# Checklist

## 节点菜单动画
- [x] 菜单展开时有缩放+淡入组合动画效果
- [x] 菜单关闭时有缩放+淡出组合动画效果
- [x] 菜单项有依次延迟出现的 stagger 效果
- [x] 动画时长和缓动函数符合配置值

## 连接线删除动画
- [x] 删除前连接线有红色闪烁警示效果
- [x] 删除时连接线有虚线化和溶解消失效果
- [x] 动画总时长约 400ms
- [x] 动画流畅无卡顿

## 右键菜单动画
- [x] 右键菜单出现时有弹性缩放动画
- [x] 右键菜单消失时有平滑退出动画
- [x] 菜单有阴影扩散效果

## CSS 动画基础设施
- [x] fadeIn/fadeOut keyframes 已定义
- [x] scaleIn/scaleOut keyframes 已定义
- [x] menuSlideIn/menuSlideOut keyframes 已定义
- [x] edgeDeleteFlash/edgeDissolve keyframes 已定义

## 配置管理
- [x] 动画配置常量已在 ui.ts 中定义
- [x] 代码使用配置常量而非硬编码值
- [x] pulse 动画 keyframe 已定义（修复现有缺失）

## 代码质量
- [x] 代码遵循项目命名规范（camelCase/PascalCase）
- [x] 无 console.log 调试代码残留
- [x] 动画不影响页面性能
