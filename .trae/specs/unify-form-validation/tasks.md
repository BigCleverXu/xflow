# Tasks

- [x] Task 1: 增强变量编辑器的空值校验
  - [x] SubTask 1.1: 在 InputVariablesEditor.vue 中添加变量名称空值的实时校验逻辑
  - [x] SubTask 1.2: 在 InputVariablesEditor.vue 中添加空值错误提示UI（红色边框+错误文本）
  - [x] SubTask 1.3: 在 OutputVariablesEditor.vue 中添加变量名称空值的实时校验逻辑
  - [x] SubTask 1.4: 在 OutputVariablesEditor.vue 中添加空值错误提示UI（红色边框+错误文本）

- [x] Task 2: 增强HTTP参数编辑器的空值校验
  - [x] SubTask 2.1: 在 AuthParamsEditor.vue 中添加参数key空值的实时校验逻辑
  - [x] SubTask 2.2: 在 AuthParamsEditor.vue 中添加空值错误提示UI
  - [x] SubTask 2.3: 在 HeadersEditor.vue 中添加参数key空值的实时校验逻辑
  - [x] SubTask 2.4: 在 HeadersEditor.vue 中添加空值错误提示UI
  - [x] SubTask 2.5: 在 BodyParamsEditor.vue 中添加参数key空值的实时校验逻辑
  - [x] SubTask 2.6: 在 BodyParamsEditor.vue 中添加空值错误提示UI

- [x] Task 3: 在 useNodeConfig 中添加空值校验状态
  - [x] SubTask 3.1: 添加 hasEmptyInputVariableNames 计算属性，检测输入变量名称是否为空
  - [x] SubTask 3.2: 添加 hasEmptyOutputVariableNames 计算属性，检测输出变量名称是否为空
  - [x] SubTask 3.3: 添加 hasEmptyAuthParamKeys 计算属性，检测鉴权参数key是否为空
  - [x] SubTask 3.4: 添加 hasEmptyHeaderParamKeys 计算属性，检测请求头参数key是否为空
  - [x] SubTask 3.5: 添加 hasEmptyBodyParamKeys 计算属性，检测请求体参数key是否为空
  - [x] SubTask 3.6: 添加 hasEmptyVariableNames 综合计算属性
  - [x] SubTask 3.7: 添加 hasEmptyHttpParamKeys 综合计算属性

- [x] Task 4: 重构 saveConfig 方法
  - [x] SubTask 4.1: 移除 saveConfig 方法中的 validateVariables 调用和 toast.error 提示
  - [x] SubTask 4.2: 移除 saveConfig 方法中的 validateHttpParams 调用和 toast.error 提示
  - [x] SubTask 4.3: 确保 saveConfig 方法仅依赖 validateConfig 校验结果

- [x] Task 5: 统一 NodeConfig.vue 的提交按钮禁用逻辑
  - [x] SubTask 5.1: 添加 hasEmptyVariables 计算属性，整合 hasEmptyInputVariableNames 和 hasEmptyOutputVariableNames
  - [x] SubTask 5.2: 添加 hasEmptyParams 计算属性，整合所有HTTP参数空值校验
  - [x] SubTask 5.3: 更新提交按钮的 :disabled 条件，包含所有校验错误状态
  - [x] SubTask 5.4: 确保禁用逻辑清晰易读，可考虑提取为计算属性

- [x] Task 6: 添加单元测试
  - [x] SubTask 6.1: 测试变量编辑器的空值校验逻辑
  - [x] SubTask 6.2: 测试HTTP参数编辑器的空值校验逻辑
  - [x] SubTask 6.3: 测试 useNodeConfig 中的空值检测计算属性
  - [x] SubTask 6.4: 测试提交按钮的禁用逻辑

# Task Dependencies

- Task 3 依赖于 Task 1, Task 2
- Task 4 依赖于 Task 3
- Task 5 依赖于 Task 3, Task 4
- Task 6 依赖于 Task 1, Task 2, Task 3, Task 4, Task 5
