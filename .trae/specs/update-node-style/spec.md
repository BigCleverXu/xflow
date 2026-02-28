# 节点样式重构 Spec

## Why
当前项目使用LogicFlow默认的矩形节点样式，视觉效果较为简单，缺乏现代工作流编辑器的专业感。参考字节跳动扣子(Coze)平台的节点设计，需要将节点改造为卡片式设计，提升用户体验和视觉美观度。

## What Changes
- 重构节点视图层，使用HtmlNode实现卡片式节点设计
- 新增节点样式配置系统，支持不同类型节点的差异化样式
- 优化节点端口样式，增强输入输出连接点的视觉辨识度
- 添加节点图标系统，为不同类型节点配置专属图标
- 实现节点悬停、选中、执行中等交互状态的视觉反馈

## Impact
- Affected specs: 节点渲染系统、节点样式配置
- Affected code: 
  - `src/nodes/base/BaseNodeModel.ts` - 节点模型基类
  - `src/nodes/base/BaseModel.ts` - 基础模型
  - `src/nodes/logic/index.ts` - 逻辑节点
  - `src/nodes/output/index.ts` - 输出节点
  - `src/nodes/base/StartNodeModel.ts` - 开始节点
  - `src/nodes/base/EndNodeModel.ts` - 结束节点
  - `src/composables/useLogicFlow.ts` - LogicFlow初始化配置

## ADDED Requirements

### Requirement: 卡片式节点设计
系统应提供类似扣子平台的卡片式节点设计，包含节点头部、内容区域和端口区域。

#### Scenario: 节点渲染
- **WHEN** 用户查看流程图时
- **THEN** 节点应以卡片形式展示，包含：
  - 节点头部：显示节点图标和名称
  - 内容区域：显示节点关键配置信息
  - 端口区域：左侧输入端口，右侧输出端口

#### Scenario: 节点尺寸
- **WHEN** 节点渲染时
- **THEN** 节点默认尺寸应为：
  - 宽度：200px
  - 最小高度：80px
  - 圆角：8px

### Requirement: 节点样式分类
系统应根据节点类型提供差异化的视觉样式。

#### Scenario: 开始节点样式
- **WHEN** 渲染开始节点时
- **THEN** 节点应使用绿色主题（#52c41a），表示流程起点

#### Scenario: 结束节点样式
- **WHEN** 渲染结束节点时
- **THEN** 节点应使用红色主题（#ff4d4f），表示流程终点

#### Scenario: 逻辑节点样式
- **WHEN** 渲染逻辑节点时
- **THEN** 节点应使用橙色主题（#fa8c16），表示逻辑处理

#### Scenario: 输出节点样式
- **WHEN** 渲染输出节点时
- **THEN** 节点应使用紫色主题（#722ed1），表示数据输出

### Requirement: 节点交互状态
系统应提供清晰的节点交互状态视觉反馈。

#### Scenario: 悬停状态
- **WHEN** 用户鼠标悬停在节点上时
- **THEN** 节点应显示：
  - 边框颜色加深
  - 添加阴影效果
  - 端口放大显示

#### Scenario: 选中状态
- **WHEN** 用户选中节点时
- **THEN** 节点应显示：
  - 蓝色边框（#1890ff）
  - 边框宽度增加至2px
  - 添加选中阴影

#### Scenario: 执行中状态
- **WHEN** 节点正在执行时
- **THEN** 节点应显示：
  - 脉冲动画效果
  - 边框闪烁提示

### Requirement: 端口样式优化
系统应优化节点端口样式，增强连接点的视觉辨识度。

#### Scenario: 输入端口
- **WHEN** 渲染输入端口时
- **THEN** 端口应显示为：
  - 圆形端口，半径4px
  - 白色填充，边框颜色与节点主题一致
  - 悬停时放大至6px

#### Scenario: 输出端口
- **WHEN** 渲染输出端口时
- **THEN** 端口应显示为：
  - 圆形端口，半径4px
  - 白色填充，边框颜色与节点主题一致
  - 悬停时放大至6px

#### Scenario: 条件端口标签
- **WHEN** 渲染条件判断节点的输出端口时
- **THEN** 端口旁应显示标签：
  - True端口显示绿色"T"标签
  - False端口显示红色"F"标签

### Requirement: 节点图标系统
系统应为不同类型节点配置专属图标。

#### Scenario: 开始节点图标
- **WHEN** 渲染开始节点时
- **THEN** 节点头部应显示播放图标（Play）

#### Scenario: 结束节点图标
- **WHEN** 渲染结束节点时
- **THEN** 节点头部应显示停止图标（Square）

#### Scenario: HTTP请求节点图标
- **WHEN** 渲染HTTP请求节点时
- **THEN** 节点头部应显示网络图标（Globe）

#### Scenario: 条件判断节点图标
- **WHEN** 渲染条件判断节点时
- **THEN** 节点头部应显示分支图标（GitBranch）

#### Scenario: 开关节点图标
- **WHEN** 渲染开关节点时
- **THEN** 节点头部应显示开关图标（GitFork）

#### Scenario: 延迟节点图标
- **WHEN** 渲染延迟节点时
- **THEN** 节点头部应显示时钟图标（Clock）

## MODIFIED Requirements

### Requirement: 节点样式配置结构
原有的NodeStyleConfig需要扩展以支持更丰富的样式配置。

**原配置结构：**
```typescript
export interface NodeStyleConfigItem {
  fill: string
  stroke: string
}
```

**新配置结构：**
```typescript
export interface NodeStyleConfigItem {
  fill: string
  stroke: string
  iconColor: string
  headerBg: string
  shadow: string
  hoverShadow: string
}
```

### Requirement: 节点视图层
节点视图需要从RectNode升级为HtmlNode，支持更丰富的HTML内容渲染。

**原实现：** 使用RectNode绘制简单矩形

**新实现：** 使用HtmlNode渲染卡片式HTML结构

## REMOVED Requirements
无移除的需求。
