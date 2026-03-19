<script setup lang="ts">
import type { editor } from 'monaco-editor'
import type { DataType } from '@/types/model/node'
import type { JsonSchema } from '@/types/schema'
import { ref, computed, toRef, watch } from 'vue'
import {
  GitBranch,
  Undo2,
  Redo2,
  Maximize2,
  Minimize2,
  Loader2,
  Code2,
} from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import MonacoEditor from './MonacoEditor.vue'
import UpstreamNodeSelector from '@/components/selectors/UpstreamNodeSelector.vue'
import { Button } from '@/components/ui/button'
import { useUpstreamNodes } from '@/composables/useUpstreamNodes'
import type { SupportedLanguage } from './types'
import { FONT_SIZE_DEFAULT, FONT_SIZE_MIN, FONT_SIZE_MAX } from './types'
import {
  matchNodeRefs,
  createNodeRefDecorations,
  updateNodeRefDecorations as applyNodeRefDecorations,
  buildNodeIdToLabelMap,
} from './nodeRefDecoration'

interface JsonEditorWithRefProps {
  modelValue: string
  lf: any
  nodeId: string
  language?: SupportedLanguage
  readOnly?: boolean
  minHeight?: string
  maxHeight?: string
  customClass?: string
  placeholder?: string
  showToolbar?: boolean
  allowedDataTypes?: DataType[]
  schema?: JsonSchema
  enableSchemaValidation?: boolean
}

const props = withDefaults(defineProps<JsonEditorWithRefProps>(), {
  language: 'json',
  readOnly: false,
  minHeight: '150px',
  maxHeight: '400px',
  customClass: '',
  placeholder: '',
  showToolbar: true,
  allowedDataTypes: undefined,
  enableSchemaValidation: true,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: string): void
  (e: 'validate', errors: editor.IMarker[]): void
  (e: 'ready'): void
}>()

// 编辑器引用
const editorRef = ref<InstanceType<typeof MonacoEditor> | null>(null)

// 上游节点选择器状态
const selectorOpen = ref(false)

// 编辑器状态
const isMaximized = ref(false)
const isFormatting = ref(false)
const currentFontSize = ref(FONT_SIZE_DEFAULT)
const canUndo = ref(false)
const canRedo = ref(false)
const nodeRefDecorationIds = ref<string[]>([])

// 使用 useUpstreamNodes composable 获取上游节点数据
const lfRef = toRef(props, 'lf')
const nodeIdRef = toRef(props, 'nodeId')
const { upstreamNodes, refreshUpstreamNodes } = useUpstreamNodes(
  lfRef,
  nodeIdRef,
)

// 构建节点ID到中文名称的映射
const nodeIdToLabelMap = computed(() =>
  buildNodeIdToLabelMap(upstreamNodes.value),
)

// 计算是否有上游节点
const hasUpstreamNodes = computed(() => upstreamNodes.value.length > 0)

// 监听上游节点变化，更新装饰器
watch(
  () => upstreamNodes.value,
  () => {
    updateNodeRefDecorations()
  },
  { deep: true },
)

// 更新节点引用装饰器
const updateNodeRefDecorations = () => {
  const monacoEditor = editorRef.value?.getEditor()
  if (!monacoEditor || !nodeIdToLabelMap.value.size) {
    return
  }

  const matches = matchNodeRefs(props.modelValue, nodeIdToLabelMap.value)
  if (matches.length === 0) {
    if (nodeRefDecorationIds.value.length > 0) {
      monacoEditor.deltaDecorations(nodeRefDecorationIds.value, [])
      nodeRefDecorationIds.value = []
    }
    return
  }

  const decorations = createNodeRefDecorations(matches)
  nodeRefDecorationIds.value = applyNodeRefDecorations(
    monacoEditor,
    nodeRefDecorationIds.value,
    decorations,
  )
}

// 处理内容更新
const handleUpdateModelValue = (value: string) => {
  emit('update:modelValue', value)
}

// 处理内容变化
const handleChange = (value: string) => {
  emit('change', value)
  updateUndoRedoState()
  updateNodeRefDecorations()
}

// 处理验证事件
const handleValidate = (errors: editor.IMarker[]) => {
  emit('validate', errors)
}

// 处理编辑器就绪
const handleReady = () => {
  emit('ready')
  updateUndoRedoState()
  updateNodeRefDecorations()
}

// 更新撤销/重做状态
const updateUndoRedoState = () => {
  if (editorRef.value) {
    canUndo.value = editorRef.value.canUndo()
    canRedo.value = editorRef.value.canRedo()
  }
}

// 格式化代码
const handleFormat = async () => {
  if (editorRef.value) {
    isFormatting.value = true
    try {
      await editorRef.value.format()
    } finally {
      isFormatting.value = false
    }
  }
}

// 撤销
const handleUndo = () => {
  if (editorRef.value) {
    editorRef.value.undo()
    updateUndoRedoState()
  }
}

// 重做
const handleRedo = () => {
  if (editorRef.value) {
    editorRef.value.redo()
    updateUndoRedoState()
  }
}

// 切换最大化
const handleToggleMaximize = () => {
  isMaximized.value = !isMaximized.value
}

// 字体大小变化
const handleFontSizeChange = (size: number) => {
  if (editorRef.value) {
    editorRef.value.setFontSize(size)
    currentFontSize.value = size
  }
}

// 打开上游节点选择器
const handleOpenSelector = () => {
  refreshUpstreamNodes()
  selectorOpen.value = true
}

// 处理上游节点选择
const handleNodeSelect = (selection: {
  nodeId: string
  fieldPath?: string
  dataType?: DataType
}) => {
  // 构建路径字符串（JSON中需要用引号包裹）
  let pathString: string
  if (selection.fieldPath) {
    pathString = `"{{${selection.nodeId}.${selection.fieldPath}}}"`
  } else {
    pathString = `"{{${selection.nodeId}}}"`
  }

  // 插入到编辑器光标位置
  insertTextAtCursor(pathString)

  // 关闭选择器并恢复焦点
  selectorOpen.value = false
  if (editorRef.value) {
    editorRef.value.focus()
  }
}

// 在光标位置插入文本
const insertTextAtCursor = (text: string) => {
  const monacoEditor = editorRef.value?.getEditor()
  if (!monacoEditor) return

  const position = monacoEditor.getPosition()
  if (!position) return

  // 使用 executeEdits 在光标位置插入文本
  monacoEditor.executeEdits('', [
    {
      range: {
        startLineNumber: position.lineNumber,
        startColumn: position.column,
        endLineNumber: position.lineNumber,
        endColumn: position.column,
      },
      text: text,
    },
  ])

  // 移动光标到插入文本之后
  const newPosition = {
    lineNumber: position.lineNumber,
    column: position.column + text.length,
  }
  monacoEditor.setPosition(newPosition)
  monacoEditor.focus()
}

// 暴露方法
defineExpose({
  focus: () => editorRef.value?.focus(),
  getValue: () => editorRef.value?.getValue() || '',
  setValue: (value: string) => editorRef.value?.setValue(value),
  format: () => editorRef.value?.format(),
  resizeEditor: () => editorRef.value?.resizeEditor(),
  getEditor: () => editorRef.value?.getEditor(),
  getMonaco: () => editorRef.value?.getMonaco(),
  undo: () => editorRef.value?.undo(),
  redo: () => editorRef.value?.redo(),
  canUndo: () => canUndo.value,
  canRedo: () => canRedo.value,
  setFontSize: (size: number) => {
    editorRef.value?.setFontSize(size)
    currentFontSize.value = size
  },
  getFontSize: () => currentFontSize.value,
  refreshUpstreamNodes,
})
</script>

<template>
  <div
    :class="
      cn(
        'json-editor-with-ref relative rounded-md border border-input overflow-hidden',
        isMaximized && 'fixed inset-0 z-50 rounded-none',
      )
    "
  >
    <!-- 自定义工具栏 -->
    <div
      v-if="showToolbar"
      class="editor-toolbar flex items-center gap-1 px-2 py-1.5 border-b border-input bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
    >
      <div class="flex items-center gap-1">
        <!-- 格式化按钮 -->
        <Button
          variant="ghost"
          size="icon"
          class="h-7 w-7"
          :disabled="isFormatting"
          title="格式化代码 (Shift+Alt+F)"
          @click="handleFormat"
        >
          <Loader2 v-if="isFormatting" class="h-3.5 w-3.5 animate-spin" />
          <Code2 v-else class="h-3.5 w-3.5" />
        </Button>

        <div class="w-px h-4 bg-border mx-1" />

        <!-- 撤销按钮 -->
        <Button
          variant="ghost"
          size="icon"
          class="h-7 w-7"
          :disabled="!canUndo"
          title="撤销 (Ctrl+Z)"
          @click="handleUndo"
        >
          <Undo2 class="h-3.5 w-3.5" />
        </Button>

        <!-- 重做按钮 -->
        <Button
          variant="ghost"
          size="icon"
          class="h-7 w-7"
          :disabled="!canRedo"
          title="重做 (Ctrl+Y)"
          @click="handleRedo"
        >
          <Redo2 class="h-3.5 w-3.5" />
        </Button>

        <div class="w-px h-4 bg-border mx-1" />

        <!-- 引用上游节点按钮 -->
        <UpstreamNodeSelector
          :open="selectorOpen"
          :upstream-nodes="upstreamNodes"
          :allowed-data-types="allowedDataTypes"
          @update:open="selectorOpen = $event"
          @select="handleNodeSelect"
        >
          <Button
            variant="ghost"
            size="icon"
            class="h-7 w-7"
            :disabled="!hasUpstreamNodes || readOnly"
            title="引用上游节点"
            @click="handleOpenSelector"
          >
            <GitBranch class="h-3.5 w-3.5" />
          </Button>
        </UpstreamNodeSelector>

        <div class="w-px h-4 bg-border mx-1" />

        <!-- 最大化/还原按钮 -->
        <Button
          variant="ghost"
          size="icon"
          class="h-7 w-7"
          :title="isMaximized ? '还原' : '最大化'"
          @click="handleToggleMaximize"
        >
          <Minimize2 v-if="isMaximized" class="h-3.5 w-3.5" />
          <Maximize2 v-else class="h-3.5 w-3.5" />
        </Button>
      </div>

      <div class="flex-1" />

      <!-- 字体大小输入 -->
      <div class="flex items-center">
        <input
          v-model.number="currentFontSize"
          type="text"
          class="h-7 w-12 text-xs text-center border border-input rounded px-1 bg-background"
          title="字体大小 (10-24)"
          @blur="
            () => {
              currentFontSize = Math.min(
                FONT_SIZE_MAX,
                Math.max(FONT_SIZE_MIN, currentFontSize || FONT_SIZE_DEFAULT),
              )
              handleFontSizeChange(currentFontSize)
            }
          "
          @keydown.enter="
            () => {
              currentFontSize = Math.min(
                FONT_SIZE_MAX,
                Math.max(FONT_SIZE_MIN, currentFontSize || FONT_SIZE_DEFAULT),
              )
              handleFontSizeChange(currentFontSize)
            }
          "
        />
      </div>
    </div>

    <!-- Monaco编辑器 -->
    <MonacoEditor
      ref="editorRef"
      :model-value="modelValue"
      :language="language"
      :read-only="readOnly"
      :min-height="isMaximized ? 'calc(100vh - 40px)' : minHeight"
      :max-height="isMaximized ? 'calc(100vh - 40px)' : maxHeight"
      :class="customClass"
      :placeholder="placeholder"
      :show-toolbar="false"
      :schema="enableSchemaValidation ? schema : undefined"
      @update:model-value="handleUpdateModelValue"
      @change="handleChange"
      @validate="handleValidate"
      @ready="handleReady"
    />
  </div>
</template>

<style scoped>
.json-editor-with-ref {
  background-color: var(--background);
  transition: all 0.3s ease;
}

.editor-toolbar {
  transition: all 0.2s ease;
}

.editor-toolbar :deep(button:disabled) {
  opacity: 0.4;
  cursor: not-allowed;
}

.editor-toolbar :deep(button:not(:disabled):hover) {
  background-color: hsl(var(--accent));
  color: hsl(var(--accent-foreground));
}

.editor-toolbar :deep(input) {
  text-align: center;
}

:deep(.node-ref-decoration) {
  color: hsl(var(--primary));
  font-weight: 500;
}

:deep(.node-ref-decoration-before) {
  color: hsl(var(--primary));
  font-weight: 600;
  opacity: 0.9;
}

:deep(.node-ref-decoration-after) {
  color: hsl(var(--foreground));
  opacity: 0.7;
}
</style>
