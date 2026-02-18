<script setup lang="ts">
import type { ConditionRule } from '@/types/model/node';
import { ConditionOperator, DataType, type TargetType, type LogicRelation } from '@/types/model/node';
import { ChevronDown, ChevronRight, Plus, X, Link } from 'lucide-vue-next';
import { computed, ref, toRef } from 'vue';
import { cn } from '@/lib/utils';
import Button from './ui/button/Button.vue';
import Input from './ui/input/Input.vue';
import Select from './ui/select/Select.vue';
import SelectContent from './ui/select/SelectContent.vue';
import SelectItem from './ui/select/SelectItem.vue';
import SelectTrigger from './ui/select/SelectTrigger.vue';
import SelectValue from './ui/select/SelectValue.vue';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { getTypeLabel, getTypeColor } from '@/utils/dataTypeHelpers';
import { generateId } from '@/utils/typeUtils';
import { useUpstreamNodes, buildCascaderOptions, type CascaderOption } from '@/composables/useUpstreamNodes';

interface Props {
  modelValue: ConditionRule[];
  lf: any;
  nodeId: string;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: ConditionRule[]): void;
}>();

const lfRef = toRef(props, 'lf');
const nodeIdRef = toRef(props, 'nodeId');

const { upstreamNodes } = useUpstreamNodes(lfRef, nodeIdRef);

const conditionRules = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

const operatorOptions = [
  { value: ConditionOperator.GT, label: '大于 (>)' },
  { value: ConditionOperator.LT, label: '小于 (<)' },
  { value: ConditionOperator.EQ, label: '等于 (==)' },
  { value: ConditionOperator.NE, label: '不等于 (!=)' },
  { value: ConditionOperator.GTE, label: '大于等于 (>=)' },
  { value: ConditionOperator.LTE, label: '小于等于 (<=)' },
];

const targetTypeOptions = [
  { value: 'node' as TargetType, label: '节点属性' },
  { value: 'fixed' as TargetType, label: '固定值' },
];

const logicRelationOptions: { value: LogicRelation; label: string }[] = [
  { value: 'AND', label: '且' },
  { value: 'OR', label: '或' },
];

const cascaderOptions = computed<CascaderOption[]>(() => buildCascaderOptions(upstreamNodes.value));

const hasUpstreamNodes = computed(() => upstreamNodes.value.length > 0);

const getSourceDisplay = (rule: ConditionRule): string => {
  if (!rule.sourceNodeId) return '选择源属性...';
  const node = upstreamNodes.value.find((n) => n.id === rule.sourceNodeId);
  if (!node) return '选择源属性...';
  if (rule.sourceFieldPath) {
    return `${node.label}.${rule.sourceFieldPath}`;
  }
  return node.label;
};

const getTargetDisplay = (rule: ConditionRule): string => {
  if (rule.targetType === 'fixed') {
    return rule.fixedValue !== undefined ? String(rule.fixedValue) : '输入固定值...';
  }
  if (!rule.targetNodeId) return '选择目标属性...';
  const node = upstreamNodes.value.find((n) => n.id === rule.targetNodeId);
  if (!node) return '选择目标属性...';
  if (rule.targetFieldPath) {
    return `${node.label}.${rule.targetFieldPath}`;
  }
  return node.label;
};

const getOperatorLabel = (operator: ConditionOperator): string => {
  const option = operatorOptions.find((o) => o.value === operator);
  return option ? option.label : operator;
};

const getRulePreview = (rule: ConditionRule): string => {
  const source = getSourceDisplay(rule);
  const operator = getOperatorLabel(rule.operator);
  const target = getTargetDisplay(rule);
  return `${source} ${operator} ${target}`;
};

const getLogicRelationColor = (relation?: LogicRelation): string => {
  if (relation === 'AND') return 'bg-green-100 text-green-800';
  if (relation === 'OR') return 'bg-blue-100 text-blue-800';
  return 'bg-gray-100 text-gray-700';
};

const getLogicRelationLabel = (relation?: LogicRelation): string => {
  const option = logicRelationOptions.find((o) => o.value === relation);
  return option ? option.label : '且';
};

const userGuideText = computed(() => {
  const count = conditionRules.value.length;
  if (count === 0) return '请添加至少一条条件规则';
  if (count === 1) return '可添加更多规则并配置逻辑关系';
  return '条件按从左到右顺序计算';
});

const sourcePopoverOpen = ref<Record<string, boolean>>({});
const sourceActivePath = ref<Record<string, string[]>>({});
const targetPopoverOpen = ref<Record<string, boolean>>({});
const targetActivePath = ref<Record<string, string[]>>({});

const getSourceCurrentOptions = (ruleId: string): CascaderOption[] => {
  const path = sourceActivePath.value[ruleId] || [];
  if (path.length === 0) {
    return cascaderOptions.value;
  }

  let currentOptions = cascaderOptions.value;
  for (const pathValue of path) {
    const found = currentOptions.find((opt) => opt.value === pathValue);
    if (found && found.children) {
      currentOptions = found.children;
    } else {
      return [];
    }
  }

  return currentOptions;
};

const handleSourceOptionClick = (ruleIndex: number, rule: ConditionRule, option: CascaderOption) => {
  const ruleId = rule.id;
  const path = sourceActivePath.value[ruleId] || [];

  if (option.children && option.children.length > 0) {
    sourceActivePath.value[ruleId] = [...path, option.value];
  } else {
    const nodeId = path[0] || option.value;
    const fieldPath = path.length > 1 ? path.slice(1).join('.') : option.value;

    updateRule(ruleIndex, {
      ...rule,
      sourceNodeId: nodeId,
      sourceFieldPath: fieldPath || undefined,
    });

    sourcePopoverOpen.value[ruleId] = false;
    sourceActivePath.value[ruleId] = [];
  }
};

const handleSourceGoBack = (ruleId: string) => {
  const path = sourceActivePath.value[ruleId] || [];
  if (path.length > 0) {
    sourceActivePath.value[ruleId] = path.slice(0, -1);
  }
};

const getTargetCurrentOptions = (ruleId: string): CascaderOption[] => {
  const path = targetActivePath.value[ruleId] || [];
  if (path.length === 0) {
    return cascaderOptions.value;
  }

  let currentOptions = cascaderOptions.value;
  for (const pathValue of path) {
    const found = currentOptions.find((opt) => opt.value === pathValue);
    if (found && found.children) {
      currentOptions = found.children;
    } else {
      return [];
    }
  }

  return currentOptions;
};

const handleTargetOptionClick = (ruleIndex: number, rule: ConditionRule, option: CascaderOption) => {
  const ruleId = rule.id;
  const path = targetActivePath.value[ruleId] || [];

  if (option.children && option.children.length > 0) {
    targetActivePath.value[ruleId] = [...path, option.value];
  } else {
    const nodeId = path[0] || option.value;
    const fieldPath = path.length > 1 ? path.slice(1).join('.') : option.value;

    updateRule(ruleIndex, {
      ...rule,
      targetType: 'node',
      targetNodeId: nodeId,
      targetFieldPath: fieldPath || undefined,
      fixedValue: undefined,
    });

    targetPopoverOpen.value[ruleId] = false;
    targetActivePath.value[ruleId] = [];
  }
};

const handleTargetGoBack = (ruleId: string) => {
  const path = targetActivePath.value[ruleId] || [];
  if (path.length > 0) {
    targetActivePath.value[ruleId] = path.slice(0, -1);
  }
};

const handleTargetTypeChange = (ruleIndex: number, rule: ConditionRule, value: TargetType) => {
  if (value === 'fixed') {
    updateRule(ruleIndex, {
      ...rule,
      targetType: 'fixed',
      targetNodeId: undefined,
      targetFieldPath: undefined,
    });
  } else {
    updateRule(ruleIndex, {
      ...rule,
      targetType: 'node',
      fixedValue: undefined,
    });
  }
};

const addRule = () => {
  const newRule: ConditionRule = {
    id: generateId('rule'),
    operator: ConditionOperator.EQ,
    targetType: 'fixed',
    fixedValue: '',
    logicRelation: 'AND',
  };
  conditionRules.value = [...conditionRules.value, newRule];
};

const updateRule = (index: number, rule: ConditionRule) => {
  const newList = [...conditionRules.value];
  newList[index] = rule;
  conditionRules.value = newList;
};

const deleteRule = (index: number) => {
  const newList = [...conditionRules.value];
  newList.splice(index, 1);
  conditionRules.value = newList;
};
</script>

<template>
  <div class="condition-rule-editor">
    <div class="mb-4">
      <div class="flex items-center justify-between mb-1">
        <h3 class="text-sm font-medium">条件规则</h3>
        <Button variant="outline" size="sm" class="h-8" @click="addRule">
          <Plus class="w-4 h-4 mr-1" />
          添加规则
        </Button>
      </div>
      <p class="text-xs text-muted-foreground">
        {{ userGuideText }}
      </p>
    </div>

    <div v-if="conditionRules.length > 0" class="space-y-3">
      <template v-for="(rule, index) in conditionRules" :key="rule.id">
        <div v-if="index > 0" class="flex items-center justify-center py-1">
          <Select
            :model-value="rule.logicRelation || 'AND'"
            @update:model-value="(value) => updateRule(index, { ...rule, logicRelation: value as LogicRelation })"
          >
            <SelectTrigger class="w-16 h-6 text-xs border-0 bg-transparent shadow-none p-0 justify-center">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="option in logicRelationOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="bg-white border rounded-lg p-3 shadow-sm">
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center gap-2">
              <span class="text-xs text-muted-foreground">规则 {{ index + 1 }}</span>
              <span
                v-if="index > 0"
                :class="cn('text-xs px-2 py-0.5 rounded font-medium', getLogicRelationColor(rule.logicRelation))"
              >
                {{ getLogicRelationLabel(rule.logicRelation) }}
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              class="shrink-0 text-muted-foreground hover:text-destructive"
              @click="deleteRule(index)"
            >
              <X class="w-4 h-4" />
            </Button>
          </div>

        <div class="space-y-3">
          <div class="grid grid-cols-[1fr,auto,1fr] gap-2 items-center">
            <Popover
              :open="sourcePopoverOpen[rule.id]"
              @update:open="(v: boolean) => { sourcePopoverOpen[rule.id] = v; if (!v) sourceActivePath[rule.id] = []; }"
            >
              <PopoverTrigger as-child>
                <button
                  type="button"
                  :disabled="!hasUpstreamNodes"
                  :class="cn(
                    'flex h-8 w-full items-center justify-between whitespace-nowrap rounded-md border px-3 py-1.5 text-xs shadow-sm',
                    'hover:bg-accent hover:text-accent-foreground',
                    'focus:outline-none focus:ring-1 focus:ring-ring',
                    !hasUpstreamNodes ? 'opacity-50 cursor-not-allowed' : '',
                    rule.sourceNodeId ? 'border-blue-300 bg-blue-50/50 text-blue-700' : 'border-input bg-transparent text-muted-foreground'
                  )"
                >
                  <span class="truncate flex items-center gap-1">
                    <Link v-if="rule.sourceNodeId" class="w-3 h-3" />
                    <span>{{ getSourceDisplay(rule) }}</span>
                  </span>
                  <ChevronDown class="w-3 h-3 opacity-50 shrink-0" />
                </button>
              </PopoverTrigger>
              <PopoverContent class="w-64 p-0" align="start">
                <div class="p-2">
                  <div
                    v-if="(sourceActivePath[rule.id] || []).length > 0"
                    class="flex items-center gap-1 px-2 py-1.5 text-sm text-muted-foreground border-b mb-2 cursor-pointer hover:bg-accent rounded"
                    @click="handleSourceGoBack(rule.id)"
                  >
                    <ChevronRight class="w-4 h-4 rotate-180" />
                    <span>返回上一级</span>
                  </div>
                  <div class="max-h-48 overflow-y-auto">
                    <div
                      v-for="option in getSourceCurrentOptions(rule.id)"
                      :key="option.value"
                      class="flex items-center justify-between px-2 py-1.5 text-sm rounded cursor-pointer hover:bg-accent hover:text-accent-foreground"
                      @click="handleSourceOptionClick(index, rule, option)"
                    >
                      <div class="flex items-center gap-2 flex-1 min-w-0">
                        <span class="truncate">{{ option.label }}</span>
                        <span
                          v-if="option.dataType"
                          :class="cn('text-xs px-1.5 py-0.5 rounded shrink-0', getTypeColor(option.dataType))"
                        >
                          {{ getTypeLabel(option.dataType) }}
                        </span>
                      </div>
                      <ChevronRight
                        v-if="option.children && option.children.length > 0"
                        class="w-4 h-4 opacity-50 shrink-0"
                      />
                    </div>
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            <Select
              :model-value="rule.operator"
              @update:model-value="(value) => updateRule(index, { ...rule, operator: value as ConditionOperator })"
            >
              <SelectTrigger class="w-28 h-8 text-xs">
                <SelectValue placeholder="运算符" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="option in operatorOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>

            <div class="w-full flex gap-1">
              <Select
                :model-value="rule.targetType"
                @update:model-value="(value) => handleTargetTypeChange(index, rule, value as TargetType)"
              >
                <SelectTrigger class="w-20 h-8 text-xs shrink-0">
                  <SelectValue placeholder="类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="option in targetTypeOptions" :key="option.value" :value="option.value">
                    {{ option.label }}
                  </SelectItem>
                </SelectContent>
              </Select>

              <Input
                v-if="rule.targetType === 'fixed'"
                :model-value="rule.fixedValue ?? ''"
                placeholder="输入固定值"
                class="flex-1 h-8 text-xs"
                @update:model-value="(value) => updateRule(index, { ...rule, fixedValue: value })"
              />

              <Popover
                v-else
                :open="targetPopoverOpen[rule.id]"
                @update:open="(v: boolean) => { targetPopoverOpen[rule.id] = v; if (!v) targetActivePath[rule.id] = []; }"
              >
                <PopoverTrigger as-child>
                  <button
                    type="button"
                    :disabled="!hasUpstreamNodes"
                    :class="cn(
                      'flex h-8 flex-1 items-center justify-between whitespace-nowrap rounded-md border px-3 py-1.5 text-xs shadow-sm',
                      'hover:bg-accent hover:text-accent-foreground',
                      'focus:outline-none focus:ring-1 focus:ring-ring',
                      !hasUpstreamNodes ? 'opacity-50 cursor-not-allowed' : '',
                      rule.targetNodeId ? 'border-blue-300 bg-blue-50/50 text-blue-700' : 'border-input bg-transparent text-muted-foreground'
                    )"
                  >
                    <span class="truncate flex items-center gap-1">
                      <Link v-if="rule.targetNodeId" class="w-3 h-3" />
                      <span>{{ getTargetDisplay(rule) }}</span>
                    </span>
                    <ChevronDown class="w-3 h-3 opacity-50 shrink-0" />
                  </button>
                </PopoverTrigger>
                <PopoverContent class="w-64 p-0" align="start">
                  <div class="p-2">
                    <div
                      v-if="(targetActivePath[rule.id] || []).length > 0"
                      class="flex items-center gap-1 px-2 py-1.5 text-sm text-muted-foreground border-b mb-2 cursor-pointer hover:bg-accent rounded"
                      @click="handleTargetGoBack(rule.id)"
                    >
                      <ChevronRight class="w-4 h-4 rotate-180" />
                      <span>返回上一级</span>
                    </div>
                    <div class="max-h-48 overflow-y-auto">
                      <div
                        v-for="option in getTargetCurrentOptions(rule.id)"
                        :key="option.value"
                        class="flex items-center justify-between px-2 py-1.5 text-sm rounded cursor-pointer hover:bg-accent hover:text-accent-foreground"
                        @click="handleTargetOptionClick(index, rule, option)"
                      >
                        <div class="flex items-center gap-2 flex-1 min-w-0">
                          <span class="truncate">{{ option.label }}</span>
                          <span
                            v-if="option.dataType"
                            :class="cn('text-xs px-1.5 py-0.5 rounded shrink-0', getTypeColor(option.dataType))"
                          >
                            {{ getTypeLabel(option.dataType) }}
                          </span>
                        </div>
                        <ChevronRight
                          v-if="option.children && option.children.length > 0"
                          class="w-4 h-4 opacity-50 shrink-0"
                        />
                      </div>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div class="text-xs text-muted-foreground bg-gray-50 rounded px-2 py-1.5">
            预览: {{ getRulePreview(rule) }}
          </div>
        </div>
        </div>
      </template>
    </div>

    <div
      v-else
      class="flex flex-col items-center justify-center py-8 border rounded-lg border-dashed bg-gray-50/50"
    >
      <p class="text-sm text-muted-foreground mb-2">暂无条件规则</p>
      <p class="text-xs text-muted-foreground/70">点击上方按钮添加规则</p>
    </div>

    <div
      v-if="!hasUpstreamNodes && conditionRules.length > 0"
      class="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded-lg"
    >
      <p class="text-xs text-yellow-700">提示：当前节点没有上游连接，无法选择节点属性。请先连接上游节点。</p>
    </div>
  </div>
</template>
