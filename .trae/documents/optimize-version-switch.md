# 优化版本切换下拉 - 防止重复调用接口

## 问题描述
选中版本为5后，依然可以点击版本5，导致重复调取接口。

## 问题分析
在 `handleVersionChange` 函数中，当用户点击已选中的版本时，没有做判断，导致重复调用 `loadSnapshotByVersion` 接口。

## 解决方案
在 `handleVersionChange` 函数开头增加判断：如果用户选择的版本号已经是当前选中的版本号（`selectedVersionNumber`），则直接返回，不调用接口。

## 实施步骤
1. 在 `WorkflowEditor.vue` 的 `handleVersionChange` 函数开头
2. 添加判断逻辑：如果 `versionNum === selectedVersionNumber.value`，则直接 `return`
3. 确保加载状态（`isSnapshotLoading`）下也能正确拦截

## 修改位置
文件：`/Users/jackxu/Desktop/code/vue/workflow/src/views/WorkflowEditor.vue`
函数：`handleVersionChange`（约在第405-422行）
