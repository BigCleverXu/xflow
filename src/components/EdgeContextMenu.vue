<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'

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
  edgeId: ''
})

const emit = defineEmits<Emits>()

const menuRef = ref<HTMLElement | null>(null)

const handleDelete = () => {
  if (props.edgeId) {
    emit('delete', props.edgeId)
  }
  emit('close')
}

const handleClickOutside = (e: MouseEvent) => {
  if (menuRef.value && !menuRef.value.contains(e.target as Node)) {
    emit('close')
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="visible"
      ref="menuRef"
      class="edge-context-menu"
      :style="{
        left: `${x}px`,
        top: `${y}px`
      }"
      @click.stop
    >
      <div class="edge-context-menu-item delete" @click="handleDelete">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
        </svg>
        <span>删除</span>
      </div>
    </div>
  </Teleport>
</template>

<style scoped lang="scss">
.edge-context-menu {
  position: fixed;
  z-index: 10000;
  min-width: 120px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  animation: fadeIn 0.15s ease-out;
}

.edge-context-menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  font-size: 14px;
  color: #334155;
  cursor: pointer;
  transition: background 0.15s ease;

  &:hover {
    background: #f1f5f9;
  }

  &.delete {
    color: #ef4444;

    &:hover {
      background: #fef2f2;
    }
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
