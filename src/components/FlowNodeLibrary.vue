<script setup lang="ts">
  import { Search } from 'lucide-vue-next'
  import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
  import { Input } from '@/components/ui/input'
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

  const handleSearchInput = (event: Event) => {
    const target = event.target as HTMLInputElement
    emit('update:searchKeyword', target.value)
  }

  const handleDragStart = (event: DragEvent, nodeType: string) => {
    emit('node-dragstart', event, nodeType)
  }
</script>

<template>
  <div class="w-64 bg-white border-r border-gray-200 flex flex-col flex-shrink-0">
    <div class="p-4 font-semibold text-sm text-gray-800 border-b border-gray-200 bg-gray-50">节点库</div>

    <div class="p-3 border-b border-gray-200">
      <div class="relative">
        <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
        <Input
          :model-value="searchKeyword"
          placeholder="搜索节点..."
          class="pl-9 h-8 text-xs w-full"
          @input="handleSearchInput"
        />
      </div>
    </div>

    <div class="flex-1 overflow-y-auto">
      <Accordion type="multiple" collapsible class="w-full">
        <AccordionItem v-for="category in categories" :key="category.id" :value="category.id" class="border-b border-gray-100 last:border-b-0">
          <AccordionTrigger class="text-xs font-medium text-gray-700 hover:text-gray-900 px-4 py-2.5 transition-colors duration-150">
            {{ category.name }}
            <span class="ml-auto text-xs text-gray-500">{{ category.nodes.length }}</span>
          </AccordionTrigger>
          <AccordionContent class="px-4 py-3 space-y-2 animate-in slide-in-from-top-5 duration-300">
            <div
              v-for="node in category.nodes"
              :key="node.type"
              class="flex items-center gap-3 p-2.5 bg-white border-2 rounded-md cursor-grab transition-all duration-200 hover:border-blue-500 hover:bg-blue-50 hover:-translate-y-0.5 hover:shadow-sm"
              :style="{ borderColor: category.color }"
              draggable="true"
              @dragstart="handleDragStart($event, node.type)"
            >
              <component :is="getNodeIcon(node.type)" class="h-5 w-5 flex-shrink-0" :style="{ color: category.color }" />
              <span class="text-xs font-medium text-gray-800 truncate">{{ getNodeLabel(node.type, node.description) }}</span>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div v-if="categories.length === 0" class="flex flex-col items-center justify-center p-8 text-gray-500">
        <Search class="h-8 w-8 mb-2 opacity-50" />
        <p class="text-xs text-center">未找到匹配的节点</p>
      </div>
    </div>
  </div>
</template>
