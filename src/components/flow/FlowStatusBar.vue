<script setup lang="ts">
withDefaults(
  defineProps<{
    statusText?: string
    nodeCount?: number
    edgeCount?: number
    hintText?: string
  }>(),
  {
    statusText: '',
    nodeCount: 0,
    edgeCount: 0,
    hintText: '拖拽节点到画布，点击节点连接点创建连线',
  },
)
</script>

<template>
  <div
    class="flex items-center p-2 bg-white border-t border-gray-200 text-xs text-gray-600 flex-shrink-0 gap-6 flex-wrap"
  >
    <div class="flex items-center gap-1.5">
      <span class="font-medium text-gray-400">状态:</span>
      <span class="text-gray-800">{{ statusText }}</span>
    </div>
    <div class="flex items-center gap-1.5">
      <span class="font-medium text-gray-400">节点:</span>
      <span class="text-gray-800">{{ nodeCount }}</span>
    </div>
    <div class="flex items-center gap-1.5">
      <span class="font-medium text-gray-400">连线:</span>
      <span class="text-gray-800">{{ edgeCount }}</span>
    </div>
    <div class="flex items-center gap-1.5">
      <span class="font-medium text-gray-400">提示:</span>
      <span class="text-gray-800">{{ hintText }}</span>
    </div>
  </div>
</template>
