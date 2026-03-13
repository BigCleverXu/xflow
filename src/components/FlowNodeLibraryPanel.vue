<script setup lang="ts">
import { Search, Blocks } from 'lucide-vue-next'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import type { Component } from 'vue'

interface NodeCategory {
  id: string
  name: string
  color: string
  nodes: Array<{
    type: string
    description?: string
  }>
}

const props = defineProps<{
  categories: NodeCategory[]
  searchKeyword?: string
  getNodeLabel: (type: string, description?: string) => string
  getNodeIcon: (type: string) => Component
}>()

const emit = defineEmits<{
  'update:searchKeyword': [value: string]
  'node-dragstart': [event: DragEvent, nodeType: string]
}>()

const isOpen = defineModel<boolean>('open', { default: false })

const handleSearchInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  emit('update:searchKeyword', target.value)
}

const handleDragStart = (event: DragEvent, nodeType: string) => {
  emit('node-dragstart', event, nodeType)
}
</script>

<template>
  <Popover v-model:open="isOpen">
    <PopoverTrigger as-child>
      <Button
        variant="ghost"
        size="sm"
        class="h-9 gap-1.5 px-3 rounded-md text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-white hover:shadow-sm"
      >
        <Blocks class="h-4 w-4" />
        <span class="hidden sm:inline">节点库</span>
      </Button>
    </PopoverTrigger>
    <PopoverContent
      class="w-[600px] max-w-[calc(100vw-2rem)] p-0"
      align="start"
      :side-offset="8"
    >
      <div class="flex flex-col">
        <div class="p-3 border-b border-gray-100 bg-gray-50/50">
          <div class="relative">
            <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
            <Input
              :model-value="searchKeyword"
              placeholder="搜索节点..."
              class="pl-9 h-9 text-sm w-full bg-white"
              @input="handleSearchInput"
            />
          </div>
        </div>

        <div class="max-h-[400px] overflow-y-auto p-3">
          <div
            v-if="categories.length === 0"
            class="flex flex-col items-center justify-center py-8 text-gray-400"
          >
            <Search class="h-8 w-8 mb-2 opacity-50" />
            <p class="text-sm text-center">未找到匹配的节点</p>
          </div>

          <div v-else class="space-y-4">
            <div v-for="category in categories" :key="category.id">
              <div class="flex items-center gap-2 mb-2">
                <div
                  class="w-2 h-2 rounded-full"
                  :style="{ backgroundColor: category.color }"
                ></div>
                <span class="text-xs font-medium text-gray-600">{{
                  category.name
                }}</span>
                <span class="text-xs text-gray-400"
                  >({{ category.nodes.length }})</span
                >
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                <div
                  v-for="node in category.nodes"
                  :key="node.type"
                  class="flex items-center gap-2 p-2 bg-white border border-gray-200 rounded-md cursor-grab transition-all duration-200 hover:border-gray-300 hover:bg-gray-50 hover:shadow-sm"
                  draggable="true"
                  @dragstart="handleDragStart($event, node.type)"
                >
                  <component
                    :is="getNodeIcon(node.type)"
                    class="h-4 w-4 flex-shrink-0"
                    :style="{ color: category.color }"
                  />
                  <span class="text-xs font-medium text-gray-700 truncate">{{
                    getNodeLabel(node.type, node.description)
                  }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PopoverContent>
  </Popover>
</template>
