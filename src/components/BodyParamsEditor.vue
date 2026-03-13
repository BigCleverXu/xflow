<script setup lang="ts">
import type { BodyParamMapping } from '@/types/model/node'
import { computed, ref } from 'vue'
import { Plus, Trash2, FileCode } from 'lucide-vue-next'
import Button from './ui/button/Button.vue'
import Input from './ui/input/Input.vue'
import Select from './ui/select/Select.vue'
import SelectContent from './ui/select/SelectContent.vue'
import SelectItem from './ui/select/SelectItem.vue'
import SelectTrigger from './ui/select/SelectTrigger.vue'
import SelectValue from './ui/select/SelectValue.vue'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { generateId } from '@/utils/typeUtils'
import { paramKeySchema } from '@/schemas/httpParamsSchema'
import ValueSourceSelector from './ValueSourceSelector.vue'
import {
  HTTP_CONTENT_TYPES,
  type BodyContentType,
  type ContentTypeOption,
} from '@/config/httpConfig'

interface ValueSource {
  valueType: 'node' | 'fixed'
  sourceNodeId?: string
  sourceFieldPath?: string
  fixedValue?: string
}

interface Props {
  modelValue: BodyParamMapping[]
  lf: any
  nodeId: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: BodyParamMapping[]): void
}>()

const selectedContentType = ref<BodyContentType>('json')

const params = computed({
  get: () => props.modelValue || [],
  set: (value) => emit('update:modelValue', value),
})

const groupedParams = computed(() => {
  const groups: Record<string, BodyParamMapping[]> = {}
  const ungrouped: BodyParamMapping[] = []

  params.value.forEach((param) => {
    const dotIndex = param.key.indexOf('.')
    if (dotIndex > 0) {
      const groupName = param.key.substring(0, dotIndex)
      if (!groups[groupName]) {
        groups[groupName] = []
      }
      groups[groupName].push(param)
    } else {
      ungrouped.push(param)
    }
  })

  return { groups, ungrouped }
})

const isDuplicateKey = (id: string, key: string): boolean => {
  if (!key) return false
  return params.value.filter((p) => p.key === key && p.id !== id).length > 0
}

const getKeyError = (key: string): string | undefined => {
  if (!key || key.trim() === '') {
    return '参数key不能为空'
  }
  const result = paramKeySchema.safeParse(key)
  if (!result.success) {
    return result.error.errors[0]?.message
  }
  return undefined
}

const getParamError = (param: BodyParamMapping): string | undefined => {
  if (isDuplicateKey(param.id, param.key)) {
    return '参数名重复'
  }
  return getKeyError(param.key)
}

const validate = () => {
  const errors: string[] = []
  params.value.forEach((param, index) => {
    if (param.valueType === 'fixed') {
      if (!param.fixedValue?.trim()) {
        errors.push(`第${index + 1}行: 请输入固定值`)
      }
    } else {
      if (!param.sourceNodeId) {
        errors.push(`第${index + 1}行: 请选择值来源`)
      }
    }
  })
  return { valid: errors.length === 0, errors }
}

defineExpose({
  validate,
})

const addParam = () => {
  const newParam: BodyParamMapping = {
    id: generateId('bodyParam'),
    key: '',
    valueType: 'node',
    sourceNodeId: '',
    sourceFieldPath: undefined,
    fixedValue: undefined,
  }
  params.value = [...params.value, newParam]
}

const deleteParam = (id: string) => {
  params.value = params.value.filter((p) => p.id !== id)
}

const updateKey = (id: string, key: string) => {
  params.value = params.value.map((p) => (p.id === id ? { ...p, key } : p))
}

const getValueSource = (param: BodyParamMapping): ValueSource => ({
  valueType: param.valueType,
  sourceNodeId: param.sourceNodeId,
  sourceFieldPath: param.sourceFieldPath,
  fixedValue: param.fixedValue,
})

const updateValueSource = (id: string, valueSource: ValueSource) => {
  params.value = params.value.map((p) =>
    p.id === id
      ? {
          ...p,
          valueType: valueSource.valueType,
          sourceNodeId: valueSource.sourceNodeId,
          sourceFieldPath: valueSource.sourceFieldPath,
          fixedValue: valueSource.fixedValue,
        }
      : p,
  )
}

const getContentTypeDescription = computed(() => {
  const option = HTTP_CONTENT_TYPES.find(
    (o) => o.value === selectedContentType.value,
  )
  return option?.description || ''
})
</script>

<template>
  <div class="body-params-editor space-y-3">
    <div
      class="flex flex-col sm:flex-row sm:items-center justify-between gap-2"
    >
      <h4 class="text-sm font-medium">请求体参数配置</h4>
      <Button variant="outline" size="sm" class="h-7 text-xs" @click="addParam">
        <Plus class="w-3 h-3 mr-1" />
        添加参数
      </Button>
    </div>

    <div
      class="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 p-3 bg-gray-50 rounded-lg border"
    >
      <span class="text-xs text-gray-600 font-medium shrink-0">内容类型</span>
      <Select v-model="selectedContentType">
        <SelectTrigger class="h-8 w-full sm:w-[200px] text-sm bg-white">
          <SelectValue placeholder="选择内容类型" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            v-for="option in HTTP_CONTENT_TYPES"
            :key="option.value"
            :value="option.value"
          >
            <div class="flex items-center gap-2">
              <component :is="option.icon" class="w-4 h-4 text-gray-500" />
              <span>{{ option.label }}</span>
            </div>
          </SelectItem>
        </SelectContent>
      </Select>
      <span class="text-xs text-gray-400 hidden sm:inline">{{
        getContentTypeDescription
      }}</span>
    </div>

    <div
      v-if="params.length === 0"
      class="text-sm text-gray-500 py-4 text-center border border-dashed rounded-lg"
    >
      暂无请求体参数，点击上方按钮添加
    </div>

    <template v-else>
      <Table class="hidden sm:table border rounded-lg">
        <TableHeader>
          <TableRow class="bg-gray-50 hover:bg-gray-50">
            <TableHead class="w-[35%]">
              <div class="flex items-center gap-1">
                <span>键名</span>
                <span
                  v-if="selectedContentType === 'form-data'"
                  class="text-xs text-gray-400"
                  >(支持文件)</span
                >
              </div>
            </TableHead>
            <TableHead class="w-[55%]">值</TableHead>
            <TableHead class="w-[10%] text-center">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <template
            v-if="
              selectedContentType === 'json' &&
              Object.keys(groupedParams.groups).length > 0
            "
          >
            <template
              v-for="(groupParams, groupName) in groupedParams.groups"
              :key="groupName"
            >
              <TableRow class="bg-blue-50/50">
                <TableCell colspan="3" class="py-1.5 px-3">
                  <div
                    class="flex items-center gap-1.5 text-xs font-medium text-blue-700"
                  >
                    <FileCode class="w-3.5 h-3.5" />
                    <span>{{ groupName }}</span>
                    <span class="text-blue-400 font-normal"
                      >({{ groupParams.length }} 个属性)</span
                    >
                  </div>
                </TableCell>
              </TableRow>
              <TableRow
                v-for="param in groupParams"
                :key="param.id"
                class="bg-white"
              >
                <TableCell class="align-top py-2">
                  <div class="space-y-1">
                    <div class="flex items-center gap-1">
                      <span class="text-xs text-gray-400 w-4">└</span>
                      <Input
                        :model-value="param.key"
                        placeholder="输入参数名称"
                        class="h-8 text-sm flex-1"
                        :class="{
                          'ring-1 ring-red-300 border-red-300':
                            getParamError(param),
                        }"
                        @input="
                          (e: Event) =>
                            updateKey(
                              param.id,
                              (e.target as HTMLInputElement).value,
                            )
                        "
                      />
                    </div>
                    <p
                      v-if="getParamError(param)"
                      class="text-xs font-medium text-red-500 ml-5"
                    >
                      {{ getParamError(param) }}
                    </p>
                  </div>
                </TableCell>
                <TableCell class="align-top py-2">
                  <ValueSourceSelector
                    :model-value="getValueSource(param)"
                    :lf="lf"
                    :node-id="nodeId"
                    placeholder="选择值来源..."
                    @update:model-value="
                      (valueSource: ValueSource) =>
                        updateValueSource(param.id, valueSource)
                    "
                  />
                </TableCell>
                <TableCell class="align-top py-2">
                  <div class="flex items-center justify-center">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      class="h-6 w-6 text-muted-foreground hover:text-destructive"
                      @click="deleteParam(param.id)"
                    >
                      <Trash2 class="w-3 h-3" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            </template>
            <TableRow v-for="param in groupedParams.ungrouped" :key="param.id">
              <TableCell class="align-top py-2">
                <div class="space-y-1">
                  <Input
                    :model-value="param.key"
                    placeholder="输入参数名称"
                    class="h-8 text-sm"
                    :class="{
                      'ring-1 ring-red-300 border-red-300':
                        getParamError(param),
                    }"
                    @input="
                      (e: Event) =>
                        updateKey(
                          param.id,
                          (e.target as HTMLInputElement).value,
                        )
                    "
                  />
                  <p
                    v-if="getParamError(param)"
                    class="text-xs font-medium text-red-500"
                  >
                    {{ getParamError(param) }}
                  </p>
                </div>
              </TableCell>
              <TableCell class="align-top py-2">
                <ValueSourceSelector
                  :model-value="getValueSource(param)"
                  :lf="lf"
                  :node-id="nodeId"
                  placeholder="选择值来源..."
                  @update:model-value="
                    (valueSource: ValueSource) =>
                      updateValueSource(param.id, valueSource)
                  "
                />
              </TableCell>
              <TableCell class="align-top py-2">
                <div class="flex items-center justify-center">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    class="h-6 w-6 text-muted-foreground hover:text-destructive"
                    @click="deleteParam(param.id)"
                  >
                    <Trash2 class="w-3 h-3" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          </template>

          <template v-else>
            <TableRow v-for="param in params" :key="param.id">
              <TableCell class="align-top py-2">
                <div class="space-y-1">
                  <div class="flex items-center gap-2">
                    <Input
                      :model-value="param.key"
                      placeholder="输入参数名称"
                      class="h-8 text-sm flex-1"
                      :class="{
                        'ring-1 ring-red-300 border-red-300':
                          getParamError(param),
                      }"
                      @input="
                        (e: Event) =>
                          updateKey(
                            param.id,
                            (e.target as HTMLInputElement).value,
                          )
                      "
                    />
                    <span
                      v-if="selectedContentType === 'form-data'"
                      class="shrink-0 px-1.5 py-0.5 text-[10px] bg-blue-100 text-blue-600 rounded border border-blue-200"
                    >
                      TEXT
                    </span>
                  </div>
                  <p
                    v-if="getParamError(param)"
                    class="text-xs font-medium text-red-500"
                  >
                    {{ getParamError(param) }}
                  </p>
                </div>
              </TableCell>
              <TableCell class="align-top py-2">
                <ValueSourceSelector
                  :model-value="getValueSource(param)"
                  :lf="lf"
                  :node-id="nodeId"
                  placeholder="选择值来源..."
                  @update:model-value="
                    (valueSource: ValueSource) =>
                      updateValueSource(param.id, valueSource)
                  "
                />
              </TableCell>
              <TableCell class="align-top py-2">
                <div class="flex items-center justify-center">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    class="h-6 w-6 text-muted-foreground hover:text-destructive"
                    @click="deleteParam(param.id)"
                  >
                    <Trash2 class="w-3 h-3" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          </template>
        </TableBody>
      </Table>

      <div class="sm:hidden space-y-3">
        <template
          v-if="
            selectedContentType === 'json' &&
            Object.keys(groupedParams.groups).length > 0
          "
        >
          <template
            v-for="(groupParams, groupName) in groupedParams.groups"
            :key="groupName"
          >
            <div class="border rounded-lg overflow-hidden">
              <div
                class="bg-blue-50/50 px-3 py-2 flex items-center gap-1.5 text-xs font-medium text-blue-700"
              >
                <FileCode class="w-3.5 h-3.5" />
                <span>{{ groupName }}</span>
                <span class="text-blue-400 font-normal"
                  >({{ groupParams.length }} 个属性)</span
                >
              </div>
              <div class="divide-y">
                <div
                  v-for="param in groupParams"
                  :key="param.id"
                  class="p-3 space-y-3"
                >
                  <div class="space-y-1">
                    <label class="text-xs font-medium text-gray-500"
                      >键名</label
                    >
                    <div class="flex items-center gap-1">
                      <span class="text-xs text-gray-400 w-4">└</span>
                      <Input
                        :model-value="param.key"
                        placeholder="输入参数名称"
                        class="h-8 text-sm flex-1"
                        :class="{
                          'ring-1 ring-red-300 border-red-300':
                            getParamError(param),
                        }"
                        @input="
                          (e: Event) =>
                            updateKey(
                              param.id,
                              (e.target as HTMLInputElement).value,
                            )
                        "
                      />
                    </div>
                    <p
                      v-if="getParamError(param)"
                      class="text-xs font-medium text-red-500 ml-5"
                    >
                      {{ getParamError(param) }}
                    </p>
                  </div>
                  <div class="space-y-1">
                    <label class="text-xs font-medium text-gray-500">值</label>
                    <ValueSourceSelector
                      :model-value="getValueSource(param)"
                      :lf="lf"
                      :node-id="nodeId"
                      placeholder="选择值来源..."
                      @update:model-value="
                        (valueSource: ValueSource) =>
                          updateValueSource(param.id, valueSource)
                      "
                    />
                  </div>
                  <div class="flex justify-end">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      class="h-6 w-6 text-muted-foreground hover:text-destructive"
                      @click="deleteParam(param.id)"
                    >
                      <Trash2 class="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </template>
          <div
            v-for="param in groupedParams.ungrouped"
            :key="param.id"
            class="border rounded-lg p-3 space-y-3"
          >
            <div class="space-y-1">
              <label class="text-xs font-medium text-gray-500">键名</label>
              <Input
                :model-value="param.key"
                placeholder="输入参数名称"
                class="h-8 text-sm"
                :class="{
                  'ring-1 ring-red-300 border-red-300': getParamError(param),
                }"
                @input="
                  (e: Event) =>
                    updateKey(param.id, (e.target as HTMLInputElement).value)
                "
              />
              <p
                v-if="getParamError(param)"
                class="text-xs font-medium text-red-500"
              >
                {{ getParamError(param) }}
              </p>
            </div>
            <div class="space-y-1">
              <label class="text-xs font-medium text-gray-500">值</label>
              <ValueSourceSelector
                :model-value="getValueSource(param)"
                :lf="lf"
                :node-id="nodeId"
                placeholder="选择值来源..."
                @update:model-value="
                  (valueSource: ValueSource) =>
                    updateValueSource(param.id, valueSource)
                "
              />
            </div>
            <div class="flex justify-end">
              <Button
                variant="ghost"
                size="icon-sm"
                class="h-6 w-6 text-muted-foreground hover:text-destructive"
                @click="deleteParam(param.id)"
              >
                <Trash2 class="w-3 h-3" />
              </Button>
            </div>
          </div>
        </template>

        <template v-else>
          <div
            v-for="param in params"
            :key="param.id"
            class="border rounded-lg p-3 space-y-3"
          >
            <div class="space-y-1">
              <label class="text-xs font-medium text-gray-500">键名</label>
              <div class="flex items-center gap-2">
                <Input
                  :model-value="param.key"
                  placeholder="输入参数名称"
                  class="h-8 text-sm flex-1"
                  :class="{
                    'ring-1 ring-red-300 border-red-300': getParamError(param),
                  }"
                  @input="
                    (e: Event) =>
                      updateKey(param.id, (e.target as HTMLInputElement).value)
                  "
                />
                <span
                  v-if="selectedContentType === 'form-data'"
                  class="shrink-0 px-1.5 py-0.5 text-[10px] bg-blue-100 text-blue-600 rounded border border-blue-200"
                >
                  TEXT
                </span>
              </div>
              <p
                v-if="getParamError(param)"
                class="text-xs font-medium text-red-500"
              >
                {{ getParamError(param) }}
              </p>
            </div>
            <div class="space-y-1">
              <label class="text-xs font-medium text-gray-500">值</label>
              <ValueSourceSelector
                :model-value="getValueSource(param)"
                :lf="lf"
                :node-id="nodeId"
                placeholder="选择值来源..."
                @update:model-value="
                  (valueSource: ValueSource) =>
                    updateValueSource(param.id, valueSource)
                "
              />
            </div>
            <div class="flex justify-end">
              <Button
                variant="ghost"
                size="icon-sm"
                class="h-6 w-6 text-muted-foreground hover:text-destructive"
                @click="deleteParam(param.id)"
              >
                <Trash2 class="w-3 h-3" />
              </Button>
            </div>
          </div>
        </template>
      </div>
    </template>

    <div class="text-xs text-gray-500 space-y-1">
      <p>配置HTTP请求体参数，参数值来源于上游节点的输出属性</p>
      <p v-if="selectedContentType === 'json'" class="text-gray-400">
        提示：使用点号表示嵌套层级，如 user.name
      </p>
      <p v-else-if="selectedContentType === 'form-data'" class="text-gray-400">
        提示：支持文件上传，值来源可选择文件节点
      </p>
      <p v-else class="text-gray-400">提示：键值对将以 URL 编码格式发送</p>
    </div>
  </div>
</template>
