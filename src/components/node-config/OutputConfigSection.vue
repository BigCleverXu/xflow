<script setup lang="ts">
import { computed } from 'vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import Label from '@/components/ui/label/Label.vue'
import OutputPropertiesEditor from '@/components/variables/OutputPropertiesEditor.vue'
import { DATA_TYPE_OPTIONS } from '@/config/nodeConstants'
import type { OutputProperty } from '@/types/model/node'

interface Props {
  outputDataType: string
  outputProperties: OutputProperty[]
  isOutputObject: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
})

const emit = defineEmits<{
  (e: 'update:outputDataType', value: string): void
  (e: 'update:outputProperties', value: OutputProperty[]): void
}>()

const localOutputDataType = computed({
  get: () => props.outputDataType,
  set: (value: string) => emit('update:outputDataType', value),
})

const localOutputProperties = computed({
  get: () => props.outputProperties,
  set: (value: OutputProperty[]) => emit('update:outputProperties', value),
})
</script>

<template>
  <div
    class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 transition-all duration-200 hover:shadow-md"
  >
    <h4 class="text-sm font-medium mb-3">输出配置</h4>
    <div class="space-y-4">
      <div class="space-y-2">
        <div class="flex items-center justify-between">
          <Label>输出数据类型 <span class="text-red-500">*</span></Label>
        </div>
        <Select
          v-model="localOutputDataType"
          class="transition-all duration-200"
          :disabled="disabled"
        >
          <SelectTrigger class="text-sm">
            <SelectValue placeholder="选择输出数据类型" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem
              v-for="option in DATA_TYPE_OPTIONS"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </SelectItem>
          </SelectContent>
        </Select>
        <p class="text-xs text-gray-500">
          定义此节点输出数据的类型，用于后续节点的类型匹配验证
        </p>
      </div>

      <div v-if="isOutputObject" class="mt-2">
        <OutputPropertiesEditor v-model="localOutputProperties" />
      </div>
    </div>
  </div>
</template>
