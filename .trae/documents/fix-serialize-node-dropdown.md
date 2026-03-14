# 修复序列化节点配置下拉选择超出范围问题

## 问题分析
序列化节点的配置面板中，`ValueSourceSelector` 组件的下拉选择（Popover）固定宽度为 `w-72`，当配置面板宽度较窄时，下拉选择会超出卡片范围。

## 修复方案
修改 `ValueSourceSelector.vue` 组件，调整 Popover 宽度设置：

1. **移除固定宽度** - 移除 `w-72` 固定宽度
2. **添加最大宽度限制** - 使用 `max-w-[100%]` 确保不超出父容器
3. **调整对齐方式** - 将 `align="start"` 改为 `align="end"` 避免左侧超出
4. **优化内容布局** - 确保内部内容适当换行

## 具体修改

### 文件：`src/components/ValueSourceSelector.vue`

#### 1. 修改变量选择 Popover
- **当前**：`<PopoverContent class="w-72 p-0" align="start">`
- **修改后**：`<PopoverContent class="max-w-[100vw] p-0" align="end">`

#### 2. 修改节点属性选择 Popover
- **当前**：`<PopoverContent class="w-72 p-0" align="start">`
- **修改后**：`<PopoverContent class="max-w-[100vw] p-0" align="end">`

## 预期效果
- 下拉选择不再超出配置面板范围
- 在不同宽度的配置面板中都能正常显示
- 保持良好的用户体验

## 验证步骤
1. 运行 `pnpm run lint` 检查代码规范
2. 运行 `pnpm run typecheck` 检查类型定义
3. 运行 `pnpm run test` 确保测试通过
4. 手动测试配置面板在不同宽度下的显示效果
