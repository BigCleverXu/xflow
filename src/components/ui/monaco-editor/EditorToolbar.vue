<script setup lang="ts">
  import type { SupportedLanguage, EditorThemeName } from './types'
  import { computed, ref, watch } from 'vue'
  import { Undo2, Redo2, Maximize2, Minimize2, Sun, Moon, Loader2, Code2 } from 'lucide-vue-next'
  import { toast } from 'vue-sonner'
  import Button from '@/components/ui/button/Button.vue'
  import Input from '@/components/ui/input/Input.vue'
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
  import { LANGUAGE_OPTIONS, FONT_SIZE_MIN, FONT_SIZE_MAX } from './types'

  interface Props {
    language: SupportedLanguage
    theme: EditorThemeName
    readOnly?: boolean
    canUndo?: boolean
    canRedo?: boolean
    isMaximized?: boolean
    isFormatting?: boolean
    fontSize?: number
  }

  const props = withDefaults(defineProps<Props>(), {
    readOnly: false,
    canUndo: false,
    canRedo: false,
    isMaximized: false,
    isFormatting: false,
    fontSize: 14
  })

  const emit = defineEmits<{
    (e: 'format'): void
    (e: 'toggle-maximize'): void
    (e: 'undo'): void
    (e: 'redo'): void
    (e: 'language-change', language: SupportedLanguage): void
    (e: 'theme-change', theme: EditorThemeName): void
    (e: 'font-size-change', size: number): void
  }>()

  const isDarkTheme = computed(() => props.theme === 'dark' || props.theme === 'custom')

  const fontSizeInput = ref(props.fontSize.toString())

  watch(
    () => props.fontSize,
    newSize => {
      fontSizeInput.value = newSize.toString()
    }
  )

  const handleFormat = () => {
    emit('format')
    toast.success('代码格式化成功')
  }

  const handleUndo = () => {
    emit('undo')
  }

  const handleRedo = () => {
    emit('redo')
  }

  const handleToggleMaximize = () => {
    emit('toggle-maximize')
  }

  const handleLanguageChange = (value: string | number | bigint | Record<string, any> | null) => {
    if (value && typeof value === 'string') {
      emit('language-change', value as SupportedLanguage)
    }
  }

  const handleThemeChange = () => {
    const themeOrder: EditorThemeName[] = ['light', 'dark']
    const currentIndex = themeOrder.indexOf(props.theme)
    const nextIndex = (currentIndex + 1) % themeOrder.length
    emit('theme-change', themeOrder[nextIndex])
  }

  const handleFontSizeInput = () => {
    const size = parseInt(fontSizeInput.value, 10)
    if (isNaN(size)) {
      fontSizeInput.value = props.fontSize.toString()
      return
    }
    const clampedSize = Math.min(FONT_SIZE_MAX, Math.max(FONT_SIZE_MIN, size))
    emit('font-size-change', clampedSize)
    fontSizeInput.value = clampedSize.toString()
  }
</script>

<template>
  <div class="editor-toolbar flex items-center gap-1 px-2 py-1.5 border-b border-input bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
    <div class="flex items-center gap-1">
      <Button variant="ghost" size="icon" class="h-7 w-7" :disabled="isFormatting" title="格式化代码 (Shift+Alt+F)" @click="handleFormat">
        <Loader2 v-if="isFormatting" class="h-3.5 w-3.5 animate-spin" />
        <Code2 v-else class="h-3.5 w-3.5" />
      </Button>

      <div class="w-px h-4 bg-border mx-1" />

      <Button variant="ghost" size="icon" class="h-7 w-7" :disabled="!canUndo" title="撤销 (Ctrl+Z)" @click="handleUndo">
        <Undo2 class="h-3.5 w-3.5" />
      </Button>

      <Button variant="ghost" size="icon" class="h-7 w-7" :disabled="!canRedo" title="重做 (Ctrl+Y)" @click="handleRedo">
        <Redo2 class="h-3.5 w-3.5" />
      </Button>

      <div class="w-px h-4 bg-border mx-1" />

      <Button variant="ghost" size="icon" class="h-7 w-7" :title="isMaximized ? '还原' : '最大化'" @click="handleToggleMaximize">
        <Minimize2 v-if="isMaximized" class="h-3.5 w-3.5" />
        <Maximize2 v-else class="h-3.5 w-3.5" />
      </Button>
    </div>

    <div class="flex-1" />

    <div class="flex items-center gap-2">
      <Select :model-value="language" @update:model-value="handleLanguageChange">
        <SelectTrigger class="h-7 w-auto min-w-[100px] text-xs">
          <SelectValue placeholder="选择语言" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem v-for="option in LANGUAGE_OPTIONS" :key="option.value" :value="option.value" class="text-xs">
            {{ option.label }}
          </SelectItem>
        </SelectContent>
      </Select>

      <Button variant="ghost" size="icon" class="h-7 w-7" :title="isDarkTheme ? '切换到亮色主题' : '切换到暗色主题'" @click="handleThemeChange">
        <Sun v-if="isDarkTheme" class="h-3.5 w-3.5" />
        <Moon v-else class="h-3.5 w-3.5" />
      </Button>

      <Input v-model="fontSizeInput" type="text" class="h-7 w-12 text-xs text-center" title="字体大小 (10-24)" @blur="handleFontSizeInput" @keydown.enter="handleFontSizeInput" />
    </div>
  </div>
</template>

<style scoped>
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
</style>
