<script setup lang="ts">
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { X } from 'lucide-vue-next'
import { useLogStore } from '@/stores/log'
import { watch } from 'vue'

const props = defineProps<{
  open: boolean
  instanceId?: string
}>()

const emit = defineEmits<{
  close: []
}>()

const logStore = useLogStore()

const handleOpenChange = (isOpen: boolean) => {
  if (!isOpen) {
    emit('close')
  }
}

watch(
  () => props.instanceId,
  (newInstanceId) => {
    if (newInstanceId && props.open) {
      logStore.fetchLogsByInstanceId(newInstanceId)
    }
  },
  { immediate: true },
)

watch(
  () => props.open,
  (newOpen) => {
    if (newOpen && props.instanceId) {
      logStore.fetchLogsByInstanceId(props.instanceId)
    }
  },
)
</script>

<template>
  <Sheet :open="open" @update:open="handleOpenChange">
    <SheetContent
      side="right"
      class="w-full sm:max-w-xl md:max-w-2xl lg:max-w-3xl p-0 flex flex-col -gap-4"
    >
      <SheetHeader
        class="p-4 border-b border-gray-200 bg-gray-50 flex-shrink-0"
      >
        <div class="flex items-center justify-between">
          <SheetTitle class="text-lg font-semibold text-gray-800">
            <slot name="header">执行日志</slot>
          </SheetTitle>
          <SheetClose as-child>
            <Button
              variant="ghost"
              size="icon"
              class="p-2 rounded-md hover:bg-gray-100 transition-colors"
              aria-label="关闭"
            >
              <X class="h-5 w-5 text-gray-500" />
            </Button>
          </SheetClose>
        </div>
      </SheetHeader>

      <div class="flex-1 overflow-hidden">
        <slot :instance-id="instanceId"></slot>
      </div>

      <div
        v-if="$slots.footer"
        class="p-4 border-t border-gray-200 bg-gray-50 flex-shrink-0"
      >
        <slot name="footer"></slot>
      </div>
    </SheetContent>
  </Sheet>
</template>
