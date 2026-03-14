# 序列化节点功能规格

## Why
当前系统缺乏将不同类型数据统一转换为字符串的能力，导致节点间数据传递时类型不匹配问题频发。序列化节点作为数据类型转换的核心组件，能够将任意类型数据安全地转换为字符串格式，确保数据在流程中的可靠传递和处理。

## What Changes
- 新增序列化节点类型 `serialize-node`，支持将任意类型数据转换为字符串
- 实现单输入端口配置，支持节点属性选择和固定值输入两种模式
- 提供标准化的字符串输出，固定输出字段名为 `outputData`
- 集成异常处理机制，对无法序列化的数据提供友好错误提示
- 在节点属性选择面板中以树状结构展示序列化节点的输出属性

## Impact
- Affected specs: 节点系统、数据类型转换、属性选择器
- Affected code:
  - `src/config/nodeTypes.ts` - 新增节点类型定义
  - `src/config/nodeLibrary.ts` - 注册新节点到节点库
  - `src/config/nodeConfigSchemas.ts` - 定义节点配置模式
  - `src/config/nodeUsageGuides.ts` - 添加节点使用指南
  - `src/nodes/serialize/` - 新增序列化节点模块
  - `backend/src/modules/workflow/executors/nodes/serialize-node.executor.ts` - 后端执行器
  - `src/components/NodeConfig.vue` - 节点配置面板集成

## ADDED Requirements

### Requirement: 序列化节点输入配置
系统应提供序列化节点的输入配置功能，支持严格的单输入端口配置。

#### Scenario: 配置节点属性选择模式
- **WHEN** 用户选择"节点属性选择"模式
- **THEN** 系统显示上游节点输出属性的级联选择器
- **AND** 用户可以从树状结构中选择特定节点的特定属性
- **AND** 选择器UI与结束节点的输出变量选择组件保持一致

#### Scenario: 配置固定值输入模式
- **WHEN** 用户选择"固定值输入"模式
- **THEN** 系统显示固定值输入框
- **AND** 用户可以直接输入任意文本内容作为输入值

#### Scenario: 严格限制单输入端口
- **WHEN** 用户尝试配置序列化节点
- **THEN** 系统仅提供单个输入配置项
- **AND** 不允许添加多个输入源
- **AND** 确保节点只有一个输入端口

### Requirement: 数据序列化处理
系统应将输入的任意类型数据统一序列化为字符串类型。

#### Scenario: 序列化基本数据类型
- **WHEN** 输入数据为字符串、数字、布尔值等基本类型
- **THEN** 系统使用 `String()` 方法转换为字符串
- **AND** 转换后的数据保持原始值的文本表示

#### Scenario: 序列化复杂对象和数组
- **WHEN** 输入数据为对象、数组等复杂类型
- **THEN** 系统使用 `JSON.stringify()` 方法进行序列化
- **AND** 序列化过程确保数据完整性
- **AND** 输出为格式化的JSON字符串

#### Scenario: 处理null和undefined
- **WHEN** 输入数据为 `null` 或 `undefined`
- **THEN** 系统将其转换为字符串 `"null"` 或 `"undefined"`
- **AND** 记录转换日志

#### Scenario: 处理无法序列化的数据
- **WHEN** 输入数据包含循环引用或其他无法序列化的内容
- **THEN** 系统捕获序列化异常
- **AND** 返回友好的错误提示信息
- **AND** 节点状态标记为失败
- **AND** 记录详细的错误日志

### Requirement: 输出规范
系统应提供标准化的字符串输出。

#### Scenario: 输出字段命名
- **WHEN** 序列化节点完成数据处理
- **THEN** 输出数据固定使用字段名 `outputData`
- **AND** 输出类型始终为字符串

#### Scenario: 属性选择树状展示
- **WHEN** 其他节点需要选择序列化节点的属性
- **THEN** 属性选择面板以树状结构展示
- **AND** 根节点显示序列化节点名称
- **AND** 子节点显示 `outputData` 字段
- **AND** 字段类型标识为 `string`

### Requirement: 节点UI渲染
系统应提供符合规范的节点UI渲染。

#### Scenario: 节点视觉设计
- **WHEN** 序列化节点渲染到画布
- **THEN** 节点整体视觉设计参考HTTP请求节点样式
- **AND** 节点宽度为360px
- **AND** 包含节点名称显示区、输入配置区、输出指示区

#### Scenario: 节点缩放适配
- **WHEN** 用户缩放画布
- **THEN** 节点在不同缩放比例下保持良好的视觉效果
- **AND** 文字和图标保持清晰可读
- **AND** 操作区域保持可点击

#### Scenario: 节点端口显示
- **WHEN** 序列化节点渲染完成
- **THEN** 左侧显示单个输入端口
- **AND** 右侧显示单个输出端口
- **AND** 端口样式符合系统统一规范

### Requirement: 系统集成
序列化节点应与现有节点系统无缝集成。

#### Scenario: 拖拽添加节点
- **WHEN** 用户从节点库拖拽序列化节点到画布
- **THEN** 节点成功添加到画布
- **AND** 节点显示在"数据处理"分类下
- **AND** 节点具有默认配置

#### Scenario: 节点连接
- **WHEN** 用户连接序列化节点与其他节点
- **THEN** 输入端口可接收任意类型数据
- **AND** 输出端口可连接到需要字符串输入的节点
- **AND** 连接线显示正确的数据流向

#### Scenario: 属性配置面板
- **WHEN** 用户双击序列化节点打开配置面板
- **THEN** 显示节点名称编辑区
- **AND** 显示输入配置区（值来源选择器）
- **AND** 显示输出说明区
- **AND** 配置面板符合系统统一的交互规范

#### Scenario: 类型定义
- **WHEN** 系统加载序列化节点
- **THEN** 提供完整的TypeScript类型定义
- **AND** 输入类型为 `any`
- **AND** 输出类型为 `string`
- **AND** 类型定义与其他节点保持一致

### Requirement: 测试验证
系统应通过全面的测试验证。

#### Scenario: 基本数据类型序列化测试
- **WHEN** 执行单元测试
- **THEN** 验证字符串类型输入的序列化
- **AND** 验证数字类型输入的序列化
- **AND** 验证布尔值类型输入的序列化
- **AND** 验证null和undefined的序列化

#### Scenario: 复杂数据类型序列化测试
- **WHEN** 执行单元测试
- **THEN** 验证简单对象的序列化
- **AND** 验证嵌套对象的序列化
- **AND** 验证数组的序列化
- **AND** 验证对象数组的序列化

#### Scenario: 异常数据处理测试
- **WHEN** 执行异常场景测试
- **THEN** 验证循环引用对象的处理
- **AND** 验证包含函数的对象的处理
- **AND** 验证包含Symbol的对象的处理
- **AND** 确保系统不会崩溃并返回友好错误

#### Scenario: 树状属性选择测试
- **WHEN** 其他节点选择序列化节点属性
- **THEN** 验证树状结构正确显示
- **AND** 验证根节点为序列化节点名称
- **AND** 验证子节点显示 `outputData`
- **AND** 验证类型标识正确

#### Scenario: 集成测试
- **WHEN** 执行端到端测试
- **THEN** 验证节点拖拽添加功能
- **AND** 验证节点连接功能
- **AND** 验证属性配置保存功能
- **AND** 验证工作流执行功能

## MODIFIED Requirements
无

## REMOVED Requirements
无
