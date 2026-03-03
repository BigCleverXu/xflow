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
  edgeId: ''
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
  <div
    v-if="visible"
    class="fixed z-50"
    :style="{ left: `${x}px`, top: `${y}px` }"
    @click.stop
  >
    <div class="min-w-32 bg-white border rounded-lg shadow-lg overflow-hidden animate-in fade-in-0 zoom-in-95">
      <div
        class="flex items-center gap-2 px-3 py-2 text-sm text-red-600 cursor-pointer hover:bg-red-50 transition-colors"
        @click="handleDelete"
      >
        <Trash2 class="w-4 h-4" />
        <span>删除</span>
      </div>
    </div>
  </div>
</template>
