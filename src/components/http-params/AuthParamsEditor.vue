<script setup lang="ts">
import type { AuthParamMapping } from '@/types/model/node'
import { ChevronDown, Plus, Sparkles, Trash2 } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { generateId } from '@/utils/typeUtils'
import { paramKeySchema } from '@/schemas/httpParamsSchema'
import ValueSourceSelector from '@/components/selectors/ValueSourceSelector.vue'
import {
  HTTP_AUTH_PRESETS,
  getAuthPreset,
  type AuthPreset,
} from '@/config/httpConfig'
import { useParamsEditor } from './useParamsEditor'

interface ValueSource {
  valueType: 'node' | 'fixed'
  sourceNodeId?: string
  sourceFieldPath?: string
  fixedValue?: string
}

interface Props {
  modelValue: AuthParamMapping[]
  lf: any
  nodeId: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: AuthParamMapping[]): void
}>()

const params = computed({
  get: () => props.modelValue || [],
  set: (value) => emit('update:modelValue', value),
})

const headerParamsOpen = ref(true)
const queryParamsOpen = ref(true)
const showPresetSelector = ref(false)

const headerParams = computed({
  get: () => params.value.filter((p) => p.location === 'header'),
  set: (value) => {
    const queryParams = params.value.filter((p) => p.location === 'query')
    emit('update:modelValue', [...value, ...queryParams])
  },
})

const queryParams = computed({
  get: () => params.value.filter((p) => p.location === 'query'),
  set: (value) => {
    const headerParamsList = params.value.filter((p) => p.location === 'header')
    emit('update:modelValue', [...headerParamsList, ...value])
  },
})

const isDuplicateKey = (
  id: string,
  key: string,
  location: 'header' | 'query',
): boolean => {
  if (!key) return false
  return (
    params.value.filter(
      (p) => p.key === key && p.location === location && p.id !== id,
    ).length > 0
  )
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

const getParamError = (param: AuthParamMapping): string | undefined => {
  if (isDuplicateKey(param.id, param.key, param.location)) {
    return '参数名重复'
  }
  return getKeyError(param.key)
}

const modelValueRef = computed(() => props.modelValue)

const { deleteParam, updateKey, getValueSource, updateValueSource } =
  useParamsEditor<AuthParamMapping>({
    modelValue: modelValueRef,
    getKeyError: (param, _allParams) => getParamError(param),
    createNewParam: () => ({
      id: generateId('authParam'),
      key: '',
      location: 'header',
      valueType: 'fixed',
      sourceNodeId: '',
      sourceFieldPath: undefined,
      fixedValue: '',
    }),
    updateParamFromValueSource: (param, valueSource) => ({
      ...param,
      valueType: valueSource.valueType,
      sourceNodeId: valueSource.sourceNodeId,
      sourceFieldPath: valueSource.sourceFieldPath,
      fixedValue: valueSource.fixedValue,
    }),
  })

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

const addParam = (location: 'header' | 'query' = 'header') => {
  const newParam: AuthParamMapping = {
    id: generateId('authParam'),
    key: '',
    location,
    valueType: 'fixed',
    sourceNodeId: '',
    sourceFieldPath: undefined,
    fixedValue: '',
  }
  emit('update:modelValue', [...params.value, newParam])
}

const handleDeleteParam = (id: string) => {
  deleteParam(id, (value) => emit('update:modelValue', value))
}

const handleUpdateKey = (id: string, key: string) => {
  updateKey(id, key, (value) => emit('update:modelValue', value))
}

const handleUpdateValueSource = (id: string, valueSource: ValueSource) => {
  updateValueSource(id, valueSource, (value) =>
    emit('update:modelValue', value),
  )
}

const applyPreset = (preset: AuthPreset) => {
  if (!preset || !preset.key) return

  const authPreset = getAuthPreset(preset.key)
  if (!authPreset) return

  const newParam: AuthParamMapping = {
    id: generateId('authParam'),
    key: authPreset.paramKey,
    location: authPreset.location,
    valueType: 'fixed',
    sourceNodeId: '',
    sourceFieldPath: undefined,
    fixedValue: authPreset.prefix || '',
  }

  emit('update:modelValue', [...params.value, newParam])
  showPresetSelector.value = false
}
</script>

<template>
  <div class="auth-params-editor space-y-3">
    <div
      class="flex flex-col sm:flex-row sm:items-center justify-between gap-2"
    >
      <h4 class="text-sm font-medium">鉴权参数配置</h4>
      <div class="flex items-center gap-2 flex-wrap">
        <div class="relative">
          <Button
            variant="outline"
            size="sm"
            class="h-7 text-xs"
            @click="showPresetSelector = !showPresetSelector"
          >
            <Sparkles class="w-3 h-3 mr-1" />
            快速添加预设
          </Button>
          <div
            v-if="showPresetSelector"
            class="absolute right-0 top-full mt-1 bg-white border rounded-md shadow-lg z-50 min-w-[200px] max-h-64 overflow-y-auto"
          >
            <div class="p-1">
              <Button
                v-for="preset in HTTP_AUTH_PRESETS"
                :key="preset.key"
                variant="ghost"
                size="sm"
                class="w-full justify-start h-auto py-2 px-3"
                @click="applyPreset(preset)"
              >
                <div class="font-medium">{{ preset.label }}</div>
                <div class="text-xs text-gray-500">
                  {{ preset.description }}
                </div>
              </Button>
            </div>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          class="h-7 text-xs"
          @click="addParam('header')"
        >
          <Plus class="w-3 h-3 mr-1" />
          添加到Header
        </Button>
        <Button
          variant="outline"
          size="sm"
          class="h-7 text-xs"
          @click="addParam('query')"
        >
          <Plus class="w-3 h-3 mr-1" />
          添加到Query
        </Button>
      </div>
    </div>

    <div
      v-if="params.length === 0"
      class="text-sm text-gray-500 py-4 text-center border border-dashed rounded-lg"
    >
      暂无鉴权参数，点击上方按钮添加或选择预设模板
    </div>

    <template v-else>
      <Collapsible v-model:open="headerParamsOpen" class="border rounded-lg">
        <CollapsibleTrigger
          class="flex items-center justify-between w-full px-3 py-2 bg-gray-50 hover:bg-gray-100 transition-colors rounded-t-lg"
        >
          <span class="text-sm font-medium text-gray-700"
            >Header位置 ({{ headerParams.length }})</span
          >
          <ChevronDown
            :class="[
              'w-4 h-4 text-gray-500 transition-transform',
              { 'rotate-180': !headerParamsOpen },
            ]"
          />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div
            v-if="headerParams.length === 0"
            class="px-3 py-4 text-sm text-gray-500 text-center border-t"
          >
            暂无Header参数
            <Button
              variant="link"
              size="sm"
              class="h-auto p-0 ml-1 text-xs"
              @click="addParam('header')"
              >添加</Button
            >
          </div>
          <div v-else class="border-t">
            <Table class="hidden sm:table border-t-0">
              <TableHeader>
                <TableRow class="bg-transparent hover:bg-transparent">
                  <TableHead class="w-[30%]">参数名</TableHead>
                  <TableHead class="w-[60%]">值</TableHead>
                  <TableHead class="w-[10%] text-center">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="param in headerParams" :key="param.id">
                  <TableCell class="align-top">
                    <div class="space-y-1">
                      <Input
                        :model-value="param.key"
                        placeholder="如 Authorization"
                        class="h-8 text-sm"
                        :class="{
                          'ring-1 ring-red-300 border-red-300':
                            getParamError(param),
                        }"
                        @input="
                          (e: Event) =>
                            handleUpdateKey(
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
                  <TableCell class="align-top">
                    <ValueSourceSelector
                      :model-value="getValueSource(param)"
                      :lf="lf"
                      :node-id="nodeId"
                      mode="rich"
                      placeholder="输入值或选择变量..."
                      @update:model-value="
                        (valueSource: ValueSource) =>
                          handleUpdateValueSource(param.id, valueSource)
                      "
                    />
                  </TableCell>
                  <TableCell class="align-top">
                    <div class="flex items-center justify-center">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        class="h-6 w-6 text-muted-foreground hover:text-destructive"
                        @click="handleDeleteParam(param.id)"
                      >
                        <Trash2 class="w-3 h-3" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
            <div class="sm:hidden divide-y">
              <div
                v-for="param in headerParams"
                :key="param.id"
                class="p-3 space-y-3"
              >
                <div class="space-y-1">
                  <Label>参数名</Label>
                  <Input
                    :model-value="param.key"
                    placeholder="如 Authorization"
                    class="h-8 text-sm"
                    :class="{
                      'ring-1 ring-red-300 border-red-300':
                        getParamError(param),
                    }"
                    @input="
                      (e: Event) =>
                        handleUpdateKey(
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
                <div class="space-y-1">
                  <Label>值</Label>
                  <ValueSourceSelector
                    :model-value="getValueSource(param)"
                    :lf="lf"
                    :node-id="nodeId"
                    mode="simple"
                    placeholder="输入值或选择变量..."
                    @update:model-value="
                      (valueSource: ValueSource) =>
                        handleUpdateValueSource(param.id, valueSource)
                    "
                  />
                </div>
                <div class="flex justify-end">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    class="h-6 w-6 text-muted-foreground hover:text-destructive"
                    @click="handleDeleteParam(param.id)"
                  >
                    <Trash2 class="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>

      <Collapsible v-model:open="queryParamsOpen" class="border rounded-lg">
        <CollapsibleTrigger
          class="flex items-center justify-between w-full px-3 py-2 bg-gray-50 hover:bg-gray-100 transition-colors rounded-t-lg"
        >
          <span class="text-sm font-medium text-gray-700"
            >Query位置 ({{ queryParams.length }})</span
          >
          <ChevronDown
            :class="[
              'w-4 h-4 text-gray-500 transition-transform',
              { 'rotate-180': !queryParamsOpen },
            ]"
          />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div
            v-if="queryParams.length === 0"
            class="px-3 py-4 text-sm text-gray-500 text-center border-t"
          >
            暂无Query参数
            <Button
              variant="link"
              size="sm"
              class="h-auto p-0 ml-1 text-xs"
              @click="addParam('query')"
              >添加</Button
            >
          </div>
          <div v-else class="border-t">
            <Table class="hidden sm:table border-t-0">
              <TableHeader>
                <TableRow class="bg-transparent hover:bg-transparent">
                  <TableHead class="w-[30%]">参数名</TableHead>
                  <TableHead class="w-[60%]">值</TableHead>
                  <TableHead class="w-[10%] text-center">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="param in queryParams" :key="param.id">
                  <TableCell class="align-top">
                    <div class="space-y-1">
                      <Input
                        :model-value="param.key"
                        placeholder="如 access_token"
                        class="h-8 text-sm"
                        :class="{
                          'ring-1 ring-red-300 border-red-300':
                            getParamError(param),
                        }"
                        @input="
                          (e: Event) =>
                            handleUpdateKey(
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
                  <TableCell class="align-top">
                    <ValueSourceSelector
                      :model-value="getValueSource(param)"
                      :lf="lf"
                      :node-id="nodeId"
                      mode="rich"
                      placeholder="输入值或选择变量..."
                      @update:model-value="
                        (valueSource: ValueSource) =>
                          handleUpdateValueSource(param.id, valueSource)
                      "
                    />
                  </TableCell>
                  <TableCell class="align-top">
                    <div class="flex items-center justify-center">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        class="h-6 w-6 text-muted-foreground hover:text-destructive"
                        @click="handleDeleteParam(param.id)"
                      >
                        <Trash2 class="w-3 h-3" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
            <div class="sm:hidden divide-y">
              <div
                v-for="param in queryParams"
                :key="param.id"
                class="p-3 space-y-3"
              >
                <div class="space-y-1">
                  <Label>参数名</Label>
                  <Input
                    :model-value="param.key"
                    placeholder="如 access_token"
                    class="h-8 text-sm"
                    :class="{
                      'ring-1 ring-red-300 border-red-300':
                        getParamError(param),
                    }"
                    @input="
                      (e: Event) =>
                        handleUpdateKey(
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
                <div class="space-y-1">
                  <Label>值</Label>
                  <ValueSourceSelector
                    :model-value="getValueSource(param)"
                    :lf="lf"
                    :node-id="nodeId"
                    mode="simple"
                    placeholder="输入值或选择变量..."
                    @update:model-value="
                      (valueSource: ValueSource) =>
                        handleUpdateValueSource(param.id, valueSource)
                    "
                  />
                </div>
                <div class="flex justify-end">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    class="h-6 w-6 text-muted-foreground hover:text-destructive"
                    @click="handleDeleteParam(param.id)"
                  >
                    <Trash2 class="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </template>

    <div class="text-xs text-gray-500 space-y-1">
      <p>
        <strong>预设模板</strong>：快速添加常用认证方式，如 Bearer Token、Basic
        Auth 等
      </p>
      <p><strong>Header位置</strong>：参数添加到请求头，如 Authorization</p>
      <p>
        <strong>Query位置</strong>：参数添加到URL查询字符串，如 access_token
      </p>
      <p>
        <strong>值</strong>：支持固定值或变量引用，固定值可使用
        <code
          class="bg-gray-100 px-1 rounded"
          v-text="'{{nodeId.fieldPath}}'"
        />
        语法嵌入变量
      </p>
    </div>
  </div>
</template>
