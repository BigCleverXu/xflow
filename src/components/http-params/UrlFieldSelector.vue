<script setup lang="ts">
import { DataType } from '@/types/model/node'
import { Link2 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { useUpstreamNodes } from '@/composables/useUpstreamNodes'
import NodeRefEditor from '@/components/selectors/NodeRefEditor.vue'

interface Props {
  modelValue: string
  lf: any
  nodeId: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const lfRef = toRef(props, 'lf')
const nodeIdRef = toRef(props, 'nodeId')

const { upstreamNodes } = useUpstreamNodes(lfRef, nodeIdRef)

const editorRef = ref<InstanceType<typeof NodeRefEditor> | null>(null)

const innerValue = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const handleSelect = (selection: {
  nodeId: string
  fieldPath?: string
  dataType?: DataType
}) => {
  emit(
    'update:modelValue',
    selection.fieldPath
      ? `{{${selection.nodeId}.${selection.fieldPath}}}`
      : `{{${selection.nodeId}}}`,
  )
}

const removeReference = (nodeId: string, fieldPath?: string) => {
  editorRef.value?.removeReference(nodeId, fieldPath)
}

defineExpose({
  removeReference,
})
</script>

<template>
  <div class="url-field-selector">
    <NodeRefEditor
      ref="editorRef"
      v-model="innerValue"
      :upstream-nodes="upstreamNodes"
      placeholder="输入URL或选择上游节点属性..."
      @select="handleSelect"
    >
      <template #trigger>
        <Button
          variant="ghost"
          size="sm"
          :disabled="upstreamNodes.length === 0"
          :title="upstreamNodes.length > 0 ? '选择节点属性' : '无上游节点'"
        >
          <Link2
            class="w-4 h-4"
            :class="
              upstreamNodes.length > 0
                ? 'text-muted-foreground'
                : 'text-muted-foreground/50'
            "
          />
        </Button>
      </template>
    </NodeRefEditor>
  </div>
</template>

<style scoped>
.url-field-selector {
  width: 100%;
}
</style>
