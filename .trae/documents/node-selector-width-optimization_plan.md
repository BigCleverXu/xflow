# 节点属性选择框宽度优化计划

## 问题描述
节点属性选择框因未设置宽度限制，当内容过长时会被撑开至无限宽度，导致页面布局问题和横向滚动条出现。

## 优化目标
1. 为所有节点属性选择框统一设置合适的最大宽度和固定宽度参数
2. 实现内容超出宽度时自动显示水平滚动条或采用文本截断（ellipsis）处理
3. 确保选择框在不同屏幕尺寸和分辨率下保持一致的视觉效果和交互体验
4. 验证优化后选择框不会因内容过长而影响页面布局或导致横向滚动条出现
5. 保持选择框原有功能完整性和操作便捷性

## 优化任务

### [ ] 任务 1: 优化 UpstreamNodeSelector 组件
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - 为 UpstreamNodeSelector 中的选择按钮设置固定宽度和最大宽度
  - 确保文本内容过长时使用 ellipsis 截断
  - 优化弹出内容的宽度和布局
- **Success Criteria**:
  - 选择按钮宽度固定，不会被内容撑开
  - 长文本内容自动截断并显示省略号
  - 弹出内容宽度合理，不影响页面布局
- **Test Requirements**:
  - `programmatic` TR-1.1: 选择按钮宽度固定为 100%，最大宽度限制在合理范围内
  - `human-judgement` TR-1.2: 长文本内容显示省略号，鼠标悬停时可查看完整内容

### [ ] 任务 2: 优化 ValueSourceSelector 组件
- **Priority**: P0
- **Depends On**: None
- **Description**:
  - 为 ValueSourceSelector 中的各种输入框和选择器设置固定宽度和最大宽度
  - 确保固定值输入框和节点属性选择框都有合适的宽度限制
  - 优化布尔值选择器和数值输入框的宽度
- **Success Criteria**:
  - 所有输入框和选择器宽度固定，不会被内容撑开
  - 长文本内容自动截断并显示省略号
  - 不同类型的输入控件宽度保持一致
- **Test Requirements**:
  - `programmatic` TR-2.1: 所有输入控件宽度固定为 100%，最大宽度限制在合理范围内
  - `human-judgement` TR-2.2: 长文本内容显示省略号，输入体验良好

### [ ] 任务 3: 优化 ConditionRuleEditor 组件
- **Priority**: P1
- **Depends On**: 任务 1, 任务 2
- **Description**:
  - 确保 ConditionRuleEditor 中的选择框布局合理
  - 为运算符选择框设置合适的宽度
  - 优化规则预览区域的宽度和布局
- **Success Criteria**:
  - 运算符选择框宽度固定，与其他选择框保持协调
  - 规则预览区域宽度合理，不影响整体布局
  - 整体布局在不同屏幕尺寸下保持一致
- **Test Requirements**:
  - `programmatic` TR-3.1: 运算符选择框宽度固定为 28ch
  - `human-judgement` TR-3.2: 整体布局紧凑美观，无横向滚动条

### [ ] 任务 4: 优化 SwitchRuleEditor 组件
- **Priority**: P1
- **Depends On**: 任务 1, 任务 2
- **Description**:
  - 确保 SwitchRuleEditor 中的选择框布局合理
  - 为运算符选择框和其他输入控件设置合适的宽度
  - 优化条件组的宽度和布局
- **Success Criteria**:
  - 所有选择框宽度固定，与其他控件保持协调
  - 条件组布局紧凑，不影响整体页面布局
  - 整体布局在不同屏幕尺寸下保持一致
- **Test Requirements**:
  - `programmatic` TR-4.1: 运算符选择框宽度固定为 28ch
  - `human-judgement` TR-4.2: 整体布局紧凑美观，无横向滚动条

### [ ] 任务 5: 测试和验证
- **Priority**: P2
- **Depends On**: 任务 1, 任务 2, 任务 3, 任务 4
- **Description**:
  - 测试不同长度的内容在选择框中的显示效果
  - 验证在不同屏幕尺寸下的布局效果
  - 确保选择框功能完整性和操作便捷性
- **Success Criteria**:
  - 长内容不会导致选择框宽度异常
  - 不同屏幕尺寸下布局保持一致
  - 选择框功能正常，操作便捷
- **Test Requirements**:
  - `programmatic` TR-5.1: 页面无横向滚动条
  - `human-judgement` TR-5.2: 选择框交互流畅，视觉效果良好

## 实现策略
1. 使用 CSS 的 `max-width` 和 `width` 属性设置选择框宽度
2. 使用 `text-overflow: ellipsis` 和 `white-space: nowrap` 实现文本截断
3. 确保选择框在 flex 布局中正确工作
4. 测试不同长度的内容和不同屏幕尺寸下的表现

## 预期效果
- 选择框宽度固定，不会被内容撑开
- 长文本内容显示省略号，保持布局整洁
- 页面无横向滚动条，布局紧凑美观
- 选择框功能完整，操作便捷