import { computed, ref } from 'vue'

export interface UsePaginationOptions {
  pageSize?: number
}

export function usePagination(options: UsePaginationOptions = {}) {
  const { pageSize: initialPageSize = 10 } = options

  const currentPage = ref(1)
  const total = ref(0)
  const pageSize = ref(initialPageSize)

  const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

  const visiblePages = computed(() => {
    const pages: number[] = []
    const start = Math.max(1, currentPage.value - 2)
    const end = Math.min(totalPages.value, currentPage.value + 2)
    for (let i = start; i <= end; i++) {
      pages.push(i)
    }
    return pages
  })

  const handlePageChange = (page: number) => {
    currentPage.value = page
  }

  const reset = () => {
    currentPage.value = 1
  }

  return {
    currentPage,
    total,
    pageSize,
    totalPages,
    visiblePages,
    handlePageChange,
    reset,
  }
}
