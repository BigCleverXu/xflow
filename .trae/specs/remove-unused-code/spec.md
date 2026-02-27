# 删除未使用代码 Spec

## Why
项目中存在未使用的方法、导入和CSS样式，这些死代码会增加代码库体积、降低代码可维护性，并可能造成混淆。清理这些未使用的代码可以提高代码质量和可读性。

## What Changes
- 删除未使用的导出函数和类型
- 删除未使用的导入语句
- 删除未使用的CSS样式
- 清理未使用的类型定义

## Impact
- Affected specs: 无
- Affected code: 
  - `src/composables/` - 可能存在未使用的导出
  - `src/utils/` - 可能存在未使用的工具函数
  - `src/stores/` - 可能存在未使用的store方法
  - `src/config/` - 可能存在未使用的配置
  - `src/styles/main.css` - 可能存在未使用的CSS样式
  - `src/types/` - 可能存在未使用的类型定义

## ADDED Requirements

### Requirement: 未使用代码检测与清理
系统 SHALL 识别并删除以下类型的未使用代码：

#### Scenario: 删除未使用的导出函数
- **WHEN** 某个导出的函数在整个项目中被引用次数为0
- **THEN** 该函数应被删除或标记为未使用

#### Scenario: 删除未使用的导入
- **WHEN** 某个导入的模块或类型在文件中未被使用
- **THEN** 该导入语句应被删除

#### Scenario: 删除未使用的CSS样式
- **WHEN** 某个CSS类名在项目代码中未被引用
- **THEN** 该CSS样式规则应被删除

#### Scenario: 删除未使用的类型定义
- **WHEN** 某个类型定义在项目中未被引用
- **THEN** 该类型定义应被删除

## MODIFIED Requirements
无

## REMOVED Requirements
无

## 检测范围

### 需要检测的目录
1. `src/composables/` - 所有组合式函数
2. `src/utils/` - 所有工具函数
3. `src/stores/` - 所有Pinia store
4. `src/config/` - 所有配置文件
5. `src/types/` - 所有类型定义
6. `src/styles/` - CSS样式文件
7. `src/components/` - Vue组件

### 检测方法
1. 使用静态代码分析识别未使用的导出
2. 使用grep搜索验证引用次数
3. 手动审查确认是否真的未使用
4. 运行测试确保删除后功能正常

### 注意事项
1. 保留公共API导出（即使当前未使用）
2. 保留测试文件中使用的代码
3. 保留框架生命周期钩子
4. 保留Vue组件的props和emits定义
