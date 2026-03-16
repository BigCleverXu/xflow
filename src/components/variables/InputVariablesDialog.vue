<script setup lang="ts">
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import type { InputVariable } from '@/types/model/node'
import { DataType } from '@/types/model/node'
import { FileText, Play, Variable, X } from 'lucide-vue-next'
import { computed, ref, watch } from 'vue'
import VariableField from './VariableField.vue'

interface Props {
  open: boolean
  variables: InputVariable[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'confirm', variables: InputVariable[]): void
  (e: 'cancel'): void
}>()

const localVariables = ref<InputVariable[]>([])

watch(
  () => props.variables,
  (newVariables) => {
    localVariables.value = newVariables.map((v) => ({
      ...v,
      value: '',
    }))
  },
  { immediate: true, deep: true },
)

const handleValueChange = (variable: InputVariable, value: any) => {
  variable.value = value
}

const isVariableValid = (variable: InputVariable): boolean => {
  if (!variable.required) {
    return true
  }

  const value = variable.value

  if (value === undefined || value === null || value === '') {
    return false
  }

  if (variable.type === DataType.OBJECT || variable.type === DataType.ARRAY) {
    if (typeof value === 'string' && value.trim() !== '') {
      try {
        JSON.parse(value)
      } catch {
        return false
      }
    }
  }

  return true
}

const isValid = computed(() => {
  return localVariables.value.every((variable) => isVariableValid(variable))
})

const requiredCount = computed(() => {
  return localVariables.value.filter((v) => v.required).length
})

const filledCount = computed(() => {
  return localVariables.value.filter(
    (v) =>
      v.required &&
      isVariableValid(v) &&
      v.value !== '' &&
      v.value !== undefined &&
      v.value !== null,
  ).length
})

const handleConfirm = () => {
  if (!isValid.value) {
    return
  }

  const processedVariables = localVariables.value.map((v) => {
    let processedValue = v.value

    if (
      (v.type === DataType.OBJECT || v.type === DataType.ARRAY) &&
      typeof v.value === 'string' &&
      v.value.trim() !== ''
    ) {
      try {
        processedValue = JSON.parse(v.value)
      } catch {
        processedValue = v.value
      }
    }

    if (v.type === DataType.NUMBER && typeof v.value === 'string') {
      const num = Number(v.value)
      if (!isNaN(num)) {
        processedValue = num
      }
    }

    if (v.type === DataType.BOOLEAN && typeof v.value === 'boolean') {
      processedValue = v.value
    }

    return {
      ...v,
      value: processedValue,
    }
  })

  emit('confirm', processedVariables)

  localVariables.value = localVariables.value.map((v) => ({
    ...v,
    value: '',
  }))

  emit('update:open', false)
}

const handleCancel = () => {
  emit('cancel')
  emit('update:open', false)
}

const handleOpenChange = (isOpen: boolean) => {
  emit('update:open', isOpen)
  if (!isOpen) {
    emit('cancel')
  }
}

const variableCount = computed(() => localVariables.value.length)
</script>

<template>
  <Sheet :open="open" :modal="false" @update:open="handleOpenChange">
    <SheetContent
      side="right"
      class="w-full sm:max-w-lg md:max-w-xl p-0 flex flex-col overflow-hidden"
    >
      <SheetHeader
        class="p-4 border-b border-gray-200 bg-white flex-shrink-0 shadow-sm"
      >
        <div class="flex items-center justify-between w-full">
          <div class="flex items-center gap-3">
            <div
              class="w-8 h-8 rounded-lg flex items-center justify-center shadow-sm"
            >
              <Variable class="h-4 w-4" />
            </div>
            <div class="flex flex-col">
              <SheetTitle class="text-base font-semibold text-gray-800"
                >输入变量配置</SheetTitle
              >
              <p class="text-xs text-gray-500 mt-0.5">
                共 {{ variableCount }} 个变量
                <span v-if="requiredCount > 0" class="ml-1">
                  · 必填 {{ filledCount }}/{{ requiredCount }}
                </span>
              </p>
            </div>
          </div>
          <SheetClose as-child>
            <Button
              variant="ghost"
              size="icon"
              class="p-2 rounded-lg hover:bg-gray-100 transition-all duration-200 group"
              aria-label="关闭"
            >
              <X
                class="h-4 w-4 text-gray-400 group-hover:text-gray-600 transition-colors"
              />
            </Button>
          </SheetClose>
        </div>
      </SheetHeader>

      <div class="flex-1 overflow-y-auto bg-gray-50">
        <div
          v-if="variableCount === 0"
          class="flex flex-col items-center justify-center py-16 px-4"
        >
          <div
            class="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4"
          >
            <FileText class="h-8 w-8 text-gray-400" />
          </div>
          <p class="text-gray-500 text-sm">暂无需要配置的输入变量</p>
        </div>

        <div v-else class="p-4 space-y-3">
          <div
            v-for="variable in localVariables"
            :key="variable.id"
            class="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-200 hover:shadow-md hover:border-gray-200"
          >
            <div class="p-4">
              <VariableField
                :variable="variable"
                :model-value="variable.value"
                @update:model-value="handleValueChange(variable, $event)"
              />
            </div>
          </div>
        </div>
      </div>

      <div
        class="flex gap-3 p-4 border-t border-gray-200 bg-white flex-shrink-0 shadow-sm"
      >
        <Button
          variant="outline"
          size="sm"
          class="flex-1 h-9 transition-all duration-200 hover:bg-gray-50"
          @click="handleCancel"
        >
          取消
        </Button>
        <Button
          size="sm"
          :disabled="!isValid"
          class="flex-1 h-9 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed bg-green-600 hover:bg-green-700"
          @click="handleConfirm"
        >
          <Play class="h-4 w-4 mr-1.5" />
          执行
        </Button>
      </div>
    </SheetContent>
  </Sheet>
</template>
