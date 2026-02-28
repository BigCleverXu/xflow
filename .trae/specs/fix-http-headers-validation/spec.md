# 修复HTTP请求头参数验证功能 Spec

## Why
当前HTTP请求节点的请求头参数验证功能存在问题：
1. 当存在重复的请求头键名时，没有显示红色警告提示
2. 当存在重复键名时，保存按钮没有被正确禁用
用户反馈请求体参数(bodyParams)的验证已正常工作，但请求头参数(headers)的验证未正常工作。

## What Changes
- 修复HeadersEditor组件中的重复Key验证UI显示问题
- 确保NodeConfig中的hasDuplicateHeaders检测逻辑与实际使用的headers格式匹配
- 确保保存按钮在请求头重复时正确禁用

## Impact
- Affected specs: http-header-params-editor
- Affected code:
  - `src/components/HeadersEditor.vue` - 添加重复Key的红色警告UI
  - `src/composables/useNodeConfig.ts` - 修复hasDuplicateHeaders的检测逻辑

## ADDED Requirements
无新增需求。

## MODIFIED Requirements

### Requirement: 请求头重复Key的红色警告UI
HeadersEditor组件必须在UI上显示重复Key的红色警告。

**当前问题：**
- HeadersEditor组件中有isDuplicateKey函数，但只在input上添加了ring样式
- 没有显示"键名重复"的文字警告

**修复后：**
```vue
<div v-if="isDuplicateKey(header.id, header.key)" class="text-xs text-red-500">键名重复</div>
```

### Requirement: 请求头重复时禁用保存按钮
当存在重复的请求头键名时，保存按钮必须被禁用。

**当前问题：**
- hasDuplicateHeaders检查的是nodeProperties.value.headers（字符串格式）
- HeadersEditor使用的是v-model绑定到headers数组

**修复后：**
- 需要修改hasDuplicateHeaders的检测逻辑，使其检查headers数组格式而非字符串

### Requirement: 保存按钮禁用条件
保存按钮的disabled属性必须包含请求头重复的检查。

**当前问题：**
- 保存按钮使用hasDuplicateHttpParams来检查
- hasDuplicateHeaders的检测逻辑不正确

**修复后：**
- 确保hasDuplicateHeaders正确检测headers数组中的重复key

## REMOVED Requirements
无移除的需求。
