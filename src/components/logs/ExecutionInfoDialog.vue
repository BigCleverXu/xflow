<script setup lang="ts">
import { ref, computed } from 'vue'
import { toast } from 'vue-sonner'
import { Copy } from 'lucide-vue-next'
import {
  DataType,
  type InputVariable,
  type OutputProperty,
} from '@/types/model/node'
import Button from '@/components/ui/button/Button.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const props = defineProps<{
  open: boolean
  instanceId: string
  inputVariables: InputVariable[]
  outputProperties: OutputProperty[]
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

const dialogOpen = computed({
  get: () => props.open,
  set: (value: boolean) => emit('update:open', value),
})

const baseUrl = ref(window.location.origin)

const requestUrl = computed(() => {
  return `${baseUrl.value}/api/workflow/instance/${props.instanceId}/execute`
})

const generateMockValue = (type: DataType): unknown => {
  switch (type) {
    case DataType.STRING:
      return 'mock_string_' + Math.random().toString(36).substring(2, 10)
    case DataType.NUMBER:
      return 0
    case DataType.BOOLEAN:
      return true
    case DataType.OBJECT:
      return {}
    case DataType.ARRAY:
      return []
    case DataType.NULL:
      return null
    case DataType.UNDEFINED:
      return undefined
    case DataType.ANY:
    default:
      return null
  }
}

const formattedInputVariables = computed(() => {
  const inputData: Record<string, unknown> = {}

  props.inputVariables.forEach((variable) => {
    inputData[variable.name] = generateMockValue(variable.type)
  })

  return JSON.stringify({ inputData }, null, 2)
})

const handleCopyInputVariables = async () => {
  if (props.inputVariables.length === 0) {
    toast.info('暂无入参定义')
    return
  }

  try {
    await navigator.clipboard.writeText(formattedInputVariables.value)
    toast.success('入参Mock数据已复制到剪贴板')
  } catch {
    toast.error('复制失败')
  }
}

const handleCopyUrl = async () => {
  try {
    await navigator.clipboard.writeText(requestUrl.value)
    toast.success('请求地址已复制到剪贴板')
  } catch {
    toast.error('复制失败')
  }
}
</script>
<template>
  <Dialog v-model:open="dialogOpen">
    <DialogContent class="max-w-2xl">
      <DialogHeader>
        <DialogTitle>执行信息</DialogTitle>
        <DialogDescription
          >查看工作流的入参、出参定义和请求地址</DialogDescription
        >
      </DialogHeader>

      <div class="space-y-6">
        <div>
          <div class="mb-3 flex items-center justify-between">
            <h3 class="text-sm font-medium">入参定义</h3>
            <Button
              variant="outline"
              size="sm"
              class="h-7 gap-1"
              @click="handleCopyInputVariables"
            >
              <Copy class="h-3.5 w-3.5" />
              复制全部入参
            </Button>
          </div>
          <div
            v-if="inputVariables.length === 0"
            class="text-sm text-muted-foreground"
          >
            暂无入参定义
          </div>
          <div v-else class="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>变量名</TableHead>
                  <TableHead>类型</TableHead>
                  <TableHead>是否必填</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="variable in inputVariables" :key="variable.id">
                  <TableCell class="font-medium">{{ variable.name }}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{{ variable.type }}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      :variant="variable.required ? 'default' : 'secondary'"
                    >
                      {{ variable.required ? '必填' : '可选' }}
                    </Badge>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </div>

        <div>
          <h3 class="mb-3 text-sm font-medium">出参定义</h3>
          <div
            v-if="outputProperties.length === 0"
            class="text-sm text-muted-foreground"
          >
            暂无出参定义
          </div>
          <div v-else class="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>变量名</TableHead>
                  <TableHead>类型</TableHead>
                  <TableHead>描述</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow
                  v-for="property in outputProperties"
                  :key="property.id"
                >
                  <TableCell class="font-medium">{{ property.name }}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{{ property.type }}</Badge>
                  </TableCell>
                  <TableCell class="text-muted-foreground">
                    {{ property.description || '-' }}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </div>

        <div>
          <h3 class="mb-3 text-sm font-medium">请求地址</h3>
          <div class="flex items-center gap-2">
            <div class="flex-1 rounded-md border bg-muted p-3">
              <code class="text-sm break-all">{{ requestUrl }}</code>
            </div>
            <Button variant="outline" size="sm" @click="handleCopyUrl">
              <Copy class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </DialogContent>
  </Dialog>
</template>
