<script setup lang="ts">
  import type { FieldMapping } from '@/types/model/node'
  import { AlertTriangle, ArrowRight, X, Hash } from 'lucide-vue-next'
  import { computed } from 'vue'
  import Button from './ui/button/Button.vue'

  interface SourceNodeInfo {
    id: string
    name: string
  }

  interface Props {
    mappings: FieldMapping[]
    sourceNodes: SourceNodeInfo[]
  }

  const props = defineProps<Props>()

  const emit = defineEmits<{
    (e: 'delete', mappingId: string): void
  }>()

  const getSourceNodeName = (sourceNodeId: string | undefined): string => {
    if (!sourceNodeId) return '未知节点'
    const node = props.sourceNodes.find(n => n.id === sourceNodeId)
    return node?.name ?? '未知节点'
  }

  const getTypeColorClass = (typeMatch: boolean | undefined): string => {
    return typeMatch ? 'text-green-600 bg-green-50' : 'text-amber-600 bg-amber-50'
  }

  const isEmpty = computed(() => props.mappings.length === 0)

  const handleDelete = (mappingId: string) => {
    emit('delete', mappingId)
  }
</script>

<template>
  <div class="field-mapping-preview">
    <div v-if="isEmpty" class="flex flex-col items-center justify-center py-8 text-muted-foreground">
      <ArrowRight class="w-8 h-8 mb-2 opacity-30" />
      <p class="text-sm">暂无字段映射</p>
      <p class="text-xs mt-1 opacity-70">请在上游节点配置输出字段</p>
    </div>

    <div v-else class="space-y-2">
      <div v-for="mapping in mappings" :key="mapping.id" :class="['group flex items-start gap-2 p-3 rounded-lg border transition-colors', mapping.typeMatch ? 'border-green-200 bg-green-50/30 hover:bg-green-50/60' : 'border-amber-200 bg-amber-50/30 hover:bg-amber-50/60']">
        <div class="flex-1 min-w-0">
          <template v-if="mapping.isFixedValue">
            <div class="flex items-center gap-1.5 mb-1">
              <Hash class="w-3 h-3 text-blue-500" />
              <span class="text-xs text-blue-600 font-medium">固定值</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm font-medium text-foreground truncate">
                {{ mapping.fixedValue || '(空值)' }}
              </span>
              <span class="px-1.5 py-0.5 text-xs rounded text-blue-600 bg-blue-50">
                Any
              </span>
            </div>
          </template>
          <template v-else>
            <div class="flex items-center gap-1.5 mb-1">
              <span class="text-xs text-muted-foreground truncate">
                {{ getSourceNodeName(mapping.sourceNodeId) }}
              </span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm font-medium text-foreground truncate">
                {{ mapping.sourceFieldPath || '(整体输出)' }}
              </span>
              <span :class="['px-1.5 py-0.5 text-xs rounded', getTypeColorClass(mapping.typeMatch)]">
                {{ mapping.sourceType }}
              </span>
            </div>
          </template>
        </div>

        <div class="flex items-center justify-center w-6 shrink-0 pt-4">
          <ArrowRight :class="['w-4 h-4', mapping.typeMatch ? 'text-green-500' : 'text-amber-500']" />
        </div>

        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-1.5 mb-1">
            <span class="text-xs text-muted-foreground">目标字段</span>
            <AlertTriangle v-if="!mapping.typeMatch" class="w-3 h-3 text-amber-500" />
          </div>
          <div class="flex items-center gap-2">
            <span class="text-sm font-medium text-foreground truncate">
              {{ mapping.targetField || '(待设置)' }}
            </span>
            <span :class="['px-1.5 py-0.5 text-xs rounded', getTypeColorClass(mapping.typeMatch)]">
              {{ mapping.targetType }}
            </span>
          </div>
        </div>

        <div class="shrink-0 pt-3">
          <Button variant="ghost" size="icon-sm" class="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity" @click="handleDelete(mapping.id)">
            <X class="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>

    <div v-if="!isEmpty && mappings.some(m => !m.typeMatch)" class="mt-3 flex items-start gap-2 p-2 rounded-md bg-amber-50 border border-amber-200">
      <AlertTriangle class="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
      <div class="text-xs text-amber-700">
        <p class="font-medium">类型不匹配警告</p>
        <p class="mt-0.5">部分字段的源类型与目标类型不一致，可能导致运行时错误。</p>
      </div>
    </div>
  </div>
</template>
