# 清理未使用代码规范

## Why
项目中存在大量未使用的函数、方法、导入语句和接口定义，这些死代码增加了代码库的维护成本，降低了代码可读性，并可能导致混淆和潜在的错误。系统清理这些未使用的代码将提高代码质量、减少包体积，并改善开发体验。

## What Changes
- 识别并移除前端项目中所有未被调用的函数、类方法和组件
- 删除所有未被引用的import语句
- 清理未被实现或未被调用的API接口定义
- 移除后端未使用的DTO、Entity字段和服务方法
- 清理未使用的类型定义和接口
- **BREAKING**: 删除所有未使用的导出成员，可能影响外部依赖（如有）

## Impact
- Affected specs: 代码质量、构建性能、维护性
- Affected code: 
  - 前端: `src/` 目录下所有 `.ts`, `.vue`, `.tsx` 文件
  - 后端: `backend/src/` 目录下所有 `.ts` 文件
  - 测试: `tests/` 目录下的测试文件

## ADDED Requirements

### Requirement: 未使用函数和方法清理
系统 SHALL 识别并移除所有未被调用的函数和类方法。

#### Scenario: 识别未使用的导出函数
- **WHEN** 函数被导出但在整个项目中被引用次数为0
- **THEN** 该函数应被标记为候选删除项

#### Scenario: 识别未使用的类方法
- **WHEN** 类的公共/私有方法在项目中被引用次数为0
- **THEN** 该方法应被标记为候选删除项

#### Scenario: 保留必要的方法
- **WHEN** 方法是生命周期钩子、装饰器方法或接口实现
- **THEN** 该方法不应被删除

### Requirement: 未使用导入语句清理
系统 SHALL 删除所有未被引用的import语句。

#### Scenario: 识别未使用的导入
- **WHEN** import语句中导入的标识符在文件中未被使用
- **THEN** 该导入应被移除

#### Scenario: 部分使用的导入
- **WHEN** import语句导入多个标识符，但只有部分被使用
- **THEN** 只移除未使用的标识符，保留被使用的

### Requirement: 未使用接口和类型清理
系统 SHALL 清理未被使用的TypeScript接口和类型定义。

#### Scenario: 识别未使用的接口
- **WHEN** 接口或类型别名未被任何代码引用
- **THEN** 该接口或类型应被移除

#### Scenario: 保留类型导出
- **WHEN** 类型在API响应或公共API中使用
- **THEN** 该类型应保留

### Requirement: 未使用API接口清理
系统 SHALL 清理未被前端调用的后端API接口。

#### Scenario: 识别未使用的API端点
- **WHEN** 后端Controller的方法没有对应的前端API调用
- **THEN** 该端点应被标记为候选删除项

#### Scenario: 保留必要的API端点
- **WHEN** API端点是RESTful规范必需的（如CRUD操作）
- **THEN** 该端点应保留

### Requirement: 安全验证
系统 SHALL 确保删除操作不会影响现有功能的正常运行。

#### Scenario: 测试验证
- **WHEN** 代码清理完成后
- **THEN** 所有现有测试必须通过

#### Scenario: 构建验证
- **WHEN** 代码清理完成后
- **THEN** 项目必须能够成功构建

### Requirement: 文档记录
系统 SHALL 提交代码变更时附上详细的清理说明。

#### Scenario: 提交信息格式
- **WHEN** 提交清理变更
- **THEN** 提交信息应包含删除的具体内容和原因

## MODIFIED Requirements
无

## REMOVED Requirements
无
