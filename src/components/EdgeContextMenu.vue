<script setup lang="ts">
import { Trash2 } from 'lucide-vue-next'

interface Props {
  visible: boolean
  x: number
  y: number
  edgeId?: string
}

interface Emits {
  delete: [edgeId: string]
  close: []
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  x: 0,
  y: 0,
  edgeId: '',
})

const emit = defineEmits<Emits>()

const handleDelete = () => {
  if (props.edgeId) {
    emit('delete', props.edgeId)
  }
  emit('close')
}
</script>

<template>
  <Transition name="context-menu">
    <div
      v-if="visible"
      class="fixed z-50"
      :style="{ left: `${x}px`, top: `${y}px` }"
      @click.stop
    >
      <div
        class="context-menu-content min-w-32 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden"
      >
        <div
          class="flex items-center gap-2 px-3 py-2 text-sm text-red-600 cursor-pointer hover:bg-red-50 transition-colors"
          @click="handleDelete"
        >
          <Trash2 class="w-4 h-4" />
          <span>删除</span>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.context-menu-enter-active {
  animation: contextMenuIn 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.context-menu-leave-active {
  animation: contextMenuOut 0.15s ease-in;
}

@keyframes contextMenuIn {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes contextMenuOut {
  from {
    opacity: 1;
    transform: scale(1);
  }
  to {
    opacity: 0;
    transform: scale(0.9);
  }
}

.context-menu-content {
  box-shadow:
    0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06),
    0 0 0 1px rgba(0, 0, 0, 0.02);
  transition: box-shadow 0.2s ease;
}

.context-menu-content:hover {
  box-shadow:
    0 10px 15px -3px rgba(0, 0, 0, 0.1),
    0 4px 6px -2px rgba(0, 0, 0, 0.05),
    0 0 0 1px rgba(0, 0, 0, 0.02);
}
</style>
