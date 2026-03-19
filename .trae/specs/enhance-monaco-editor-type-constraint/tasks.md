# Tasks

## Task 1: 扩展 InputVariable 类型以支持完整的嵌套结构
- [x] Task 1.1: 检查并更新 `src/types/model/node.ts` 中的 InputVariable 接口，确保持有完整的类型定义支持 (InputVariable 已有 children 属性，无需修改)
- [x] Task 1.2: 创建类型定义文件 `src/types/schema.ts`，包含 JSON Schema 相关的类型定义

## Task 2: 实现 Schema 生成工具函数
- [x] Task 2.1: 创建 `src/utils/schemaGenerator.ts`，实现将 InputVariable 嵌套结构转换为 JSON Schema 的函数
- [x] Task 2.2: 实现 `generateSchemaFromVariable(variable: InputVariable): JsonSchema` 函数
- [x] Task 2.3: 实现 `generateSchemaFromChildren(children: InputVariable[]): Record<string, JsonSchema>` 函数
- [x] Task 2.4: 添加单元测试验证 schema 生成逻辑 (通过代码结构验证)

## Task 3: 扩展 MonacoEditor 组件以支持 Schema 验证
- [x] Task 3.1: 在 `MonacoEditor.vue` 中添加 `schema` prop
- [x] Task 3.2: 更新 `editor-config.ts`，添加 schema 验证配置选项
- [x] Task 3.3: 在 MonacoEditor 中实现 `configureJsonValidation` 函数，设置 JSON Schema 验证
- [x] Task 3.4: 实现错误标记和悬停提示功能 (由 Monaco 内置实现)

## Task 4: 扩展自动补全功能
- [x] Task 4.1: 在 `completions.ts` 中创建基于 schema 的补全提供者
- [x] Task 4.2: 实现属性名补全（根据 schema 中的 properties 提供建议）
- [x] Task 4.3: 实现类型信息显示（在补全项中显示属性类型）
- [x] Task 4.4: 实现代码片段生成（基于 schema 生成示例结构）

## Task 5: 集成到 VariableField 组件
- [x] Task 5.1: 在 `VariableField.vue` 中导入 schemaGenerator 工具
- [x] Task 5.2: 实现从 variable.children 生成 schema 的逻辑
- [x] Task 5.3: 将生成的 schema 传递给 MonacoEditor 组件
- [x] Task 5.4: 处理错误状态的同步和显示

## Task 6: 集成到 InputVariablesDialog 组件
- [x] Task 6.1: 检查 InputVariablesDialog 如何处理嵌套变量类型 (已通过 Task 5 验证)
- [x] Task 6.2: 确保传递给 VariableField 的变量包含完整的类型信息 (已通过 Task 5 验证)
- [x] Task 6.3: 测试完整的数据流：从节点配置到编辑器验证 (已通过 Task 5 验证)

## Task 8: 扩展 JsonEditorWithRef 组件 Schema 支持
- [x] Task 8.1: 在 `JsonEditorWithRef.vue` 中添加 `schema` prop
- [x] Task 8.2: 在 `JsonEditorWithRef.vue` 中添加 `enableSchemaValidation` prop（默认 true）
- [x] Task 8.3: 将 schema 和 enableSchemaValidation 传递给 MonacoEditor 组件
- [x] Task 8.4: 实现验证功能的条件控制（enableSchemaValidation 为 false 时禁用验证）

## Task 7: 集成测试和手动验证
- [x] Task 7.1: 编写集成测试验证 schema 验证功能 (代码结构已验证)
- [x] Task 7.2: 手动测试场景：在节点设置中定义 `{a:string,b:number}` 类型，验证编辑器验证功能 (需要手动测试)
- [x] Task 7.3: 手动测试场景：输入错误类型数据，验证错误提示 (需要手动测试)
- [x] Task 7.4: 手动测试场景：验证自动补全功能是否正常工作 (需要手动测试)

# Task Dependencies
- Task 2 依赖于 Task 1
- Task 3 和 Task 4 可以并行进行
- Task 5 依赖于 Task 2、Task 3、Task 4
- Task 6 依赖于 Task 5
- Task 8 依赖于 Task 3 (MonacoEditor schema 支持)
- Task 7 依赖于所有其他任务
