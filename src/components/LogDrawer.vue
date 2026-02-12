<script setup lang="ts">
  import { ref, watch, onMounted, onBeforeUnmount } from 'vue'

  const props = defineProps<{
    open: boolean
  }>()

  const emit = defineEmits<{
    close: []
  }>()

  const handleClose = () => {
    emit('close')
  }

  const handleBackdropClick = (event: MouseEvent) => {
    if (event.target === event.currentTarget) {
      handleClose()
    }
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && props.open) {
      handleClose()
    }
  }

  watch(
    () => props.open,
    isOpen => {
      if (isOpen) {
        document.body.style.overflow = 'hidden'
      } else {
        document.body.style.overflow = ''
      }
    }
  )

  onMounted(() => {
    document.addEventListener('keydown', handleKeyDown)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('keydown', handleKeyDown)
    document.body.style.overflow = ''
  })
</script>

<template>
  <div v-if="open" class="fixed inset-0 z-50 flex" @click="handleBackdropClick">
    <!-- 遮罩层 -->
    <div class="fixed inset-0 bg-black/30 backdrop-blur-sm transition-opacity duration-250"></div>

    <!-- 抽屉内容 -->
    <div class="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-xl transform transition-transform duration-250 ease-out z-10 flex flex-col">
      <!-- 抽屉头部 -->
      <div class="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
        <slot name="header">
          <h3 class="text-lg font-semibold text-gray-800">执行日志</h3>
        </slot>
        <button @click="handleClose" class="p-2 rounded-md hover:bg-gray-100 transition-colors" aria-label="关闭">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- 抽屉内容 -->
      <div class="flex-1 overflow-hidden">
        <slot></slot>
      </div>

      <!-- 抽屉底部 -->
      <div v-if="$slots.footer" class="p-4 border-t border-gray-200 bg-gray-50">
        <slot name="footer"></slot>
      </div>
    </div>
  </div>
</template>

<style scoped>
  @media (max-width: 640px) {
    .max-w-md {
      max-width: 100%;
    }
  }
</style>
