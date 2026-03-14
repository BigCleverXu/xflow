<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { SheetClose } from '@/components/ui/sheet'
import {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@/components/ui/tooltip'
import { HelpCircle, X } from 'lucide-vue-next'
import { getNodeUsageGuide } from '@/config/nodeUsageGuides'

interface Props {
  nodeName: string
  nodeType: string
  nodeColor: string
}

defineProps<Props>()
</script>

<template>
  <div
    class="p-4 border-b border-gray-200 bg-white flex-shrink-0 shadow-sm flex items-center justify-between w-full"
  >
    <div class="flex items-center gap-3">
      <div
        class="w-4 h-4 rounded-full flex items-center justify-center"
        :style="{ backgroundColor: nodeColor }"
      >
        <div class="w-1.5 h-1.5 rounded-full bg-white"></div>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-sm font-medium">{{ nodeName || '节点' }}</span>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="icon-sm"
                class="p-0.5 rounded-full hover:bg-gray-100 transition-colors"
              >
                <HelpCircle
                  class="h-3.5 w-3.5 text-gray-400 hover:text-gray-600"
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent
              side="bottom"
              align="start"
              :side-offset="8"
              class="max-w-sm p-3 bg-white border border-gray-200 shadow-lg"
            >
              <div
                class="text-xs text-gray-600 leading-relaxed whitespace-pre-line overflow-y-auto"
              >
                {{ getNodeUsageGuide(nodeType) }}
              </div>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      <p class="text-xs text-gray-500">({{ nodeType }})</p>
    </div>
    <SheetClose as-child>
      <Button
        variant="ghost"
        size="icon"
        class="p-2 rounded-md hover:bg-gray-100 transition-colors duration-200"
        aria-label="关闭"
      >
        <X class="h-4 w-4 text-gray-500" />
      </Button>
    </SheetClose>
  </div>
</template>
