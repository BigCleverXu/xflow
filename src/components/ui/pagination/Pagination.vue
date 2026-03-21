<script setup lang="ts">
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'

interface Props {
  modelValue: number
  total: number
  pageSize?: number
  pageSizeOptions?: number[]
  siblingCount?: number
  disabled?: boolean
  showPageSizeSelector?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  pageSize: 10,
  pageSizeOptions: () => [10, 20, 50, 100],
  siblingCount: 1,
  disabled: false,
  showPageSizeSelector: true,
})

const emit = defineEmits<{
  'update:modelValue': [page: number]
  'update:pageSize': [size: number]
  'page-change': [page: number]
  'pagesize-change': [size: number]
}>()

const totalPages = computed(() => Math.ceil(props.total / props.pageSize))

const range = (start: number, end: number) => {
  const length = end - start + 1
  return Array.from({ length }, (_, i) => start + i)
}

const paginationRange = computed(() => {
  const totalPageNumbers = props.siblingCount * 2 + 5

  if (totalPages.value <= totalPageNumbers) {
    return range(1, totalPages.value)
  }

  const leftSiblingIndex = Math.max(props.modelValue - props.siblingCount, 1)
  const rightSiblingIndex = Math.min(
    props.modelValue + props.siblingCount,
    totalPages.value,
  )

  const showLeftEllipsis = leftSiblingIndex > 2
  const showRightEllipsis = rightSiblingIndex < totalPages.value - 1

  if (!showLeftEllipsis && showRightEllipsis) {
    const leftRange = range(1, 3 + props.siblingCount * 2)
    return [...leftRange, '...', totalPages.value]
  }

  if (showLeftEllipsis && !showRightEllipsis) {
    const rightRange = range(
      totalPages.value - (2 + props.siblingCount * 2),
      totalPages.value,
    )
    return [1, '...', ...rightRange]
  }

  const middleRange = range(leftSiblingIndex, rightSiblingIndex)
  return [1, '...', ...middleRange, '...', totalPages.value]
})

const handlePageChange = (page: number) => {
  if (
    props.disabled ||
    page < 1 ||
    page > totalPages.value ||
    page === props.modelValue
  ) {
    return
  }
  emit('update:modelValue', page)
  emit('page-change', page)
}

const handlePrev = () => {
  if (props.disabled || props.modelValue <= 1) return
  handlePageChange(props.modelValue - 1)
}

const handleNext = () => {
  if (props.disabled || props.modelValue >= totalPages.value) return
  handlePageChange(props.modelValue + 1)
}

const handlePageSizeChange = (value: any) => {
  if (value === null || value === undefined) return
  const newSize = Number(value)
  if (props.disabled || newSize === props.pageSize) return
  emit('update:pageSize', newSize)
  emit('pagesize-change', newSize)
}
</script>

<template>
  <div class="flex items-center justify-between">
    <div class="flex items-center gap-4">
      <p
        v-if="showPageSizeSelector"
        class="text-sm text-muted-foreground flex items-center gap-1"
      >
        每页
        <Select
          :model-value="String(pageSize)"
          :disabled="disabled"
          @update:model-value="handlePageSizeChange"
        >
          <SelectTrigger class="w-20 h-8">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem
              v-for="size in pageSizeOptions"
              :key="size"
              :value="String(size)"
            >
              {{ size }}
            </SelectItem>
          </SelectContent>
        </Select>
        条
      </p>
      <p class="text-sm text-muted-foreground">
        共
        <span class="font-medium text-foreground">{{ total }}</span>
        条记录
      </p>
    </div>

    <div class="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        class="h-8"
        :disabled="disabled || modelValue === 1"
        @click="handlePrev"
      >
        <ChevronLeft class="h-4 w-4" />
        上一页
      </Button>

      <div class="flex items-center gap-1">
        <template v-for="item in paginationRange" :key="item">
          <span v-if="item === '...'" class="px-2 text-muted-foreground">
            ...
          </span>
          <Button
            v-else
            :variant="item === modelValue ? 'default' : 'outline'"
            size="sm"
            class="h-8 w-8 p-0"
            :disabled="disabled"
            @click="handlePageChange(item as number)"
          >
            {{ item }}
          </Button>
        </template>
      </div>

      <Button
        variant="outline"
        size="sm"
        class="h-8"
        :disabled="disabled || modelValue === totalPages"
        @click="handleNext"
      >
        下一页
        <ChevronRight class="h-4 w-4" />
      </Button>
    </div>
  </div>
</template>
