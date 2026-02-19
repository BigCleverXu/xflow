<script setup lang="ts">
import type { SwitchRuleItem, SwitchConditionGroup } from '@/types/model/node';
import { SwitchOperator, type TargetType, type LogicRelation, isSwitchRule, isSwitchConditionGroup } from '@/types/model/node';
import { ChevronDown, ChevronRight, Plus, X, Link, GripVertical, ArrowUp, ArrowDown, ChevronsUpDown } from 'lucide-vue-next';
import { computed, ref, toRef, h, type VNode } from 'vue';
import { cn } from '@/lib/utils';
import Button from './ui/button/Button.vue';
import Input from './ui/input/Input.vue';
import Select from './ui/select/Select.vue';
import SelectContent from './ui/select/SelectContent.vue';
import SelectItem from './ui/select/SelectItem.vue';
import SelectTrigger from './ui/select/SelectTrigger.vue';
import SelectValue from './ui/select/SelectValue.vue';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { getTypeLabel, getTypeColor } from '@/utils/dataTypeHelpers';
import { generateId } from '@/utils/typeUtils';
import { useUpstreamNodes, buildCascaderOptions, type CascaderOption } from '@/composables/useUpstreamNodes';
import type { SwitchRule } from '@/types/model/node';

interface Props {
  modelValue: SwitchRuleItem[];
  lf: any;
  nodeId: string;
  enableDefaultOutput: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: SwitchRuleItem[]): void;
  (e: 'update:enableDefaultOutput', value: boolean): void;
}>();

const lfRef = toRef(props, 'lf');
const nodeIdRef = toRef(props, 'nodeId');

const { upstreamNodes } = useUpstreamNodes(lfRef, nodeIdRef);

const switchRules = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

const defaultOutputEnabled = computed({
  get: () => props.enableDefaultOutput,
  set: (value) => emit('update:enableDefaultOutput', value),
});

const operatorOptions = [
  { value: SwitchOperator.EQ, label: '等于 (==)' },
  { value: SwitchOperator.NE, label: '不等于 (!=)' },
  { value: SwitchOperator.GT, label: '大于 (>)' },
  { value: SwitchOperator.LT, label: '小于 (<)' },
  { value: SwitchOperator.GTE, label: '大于等于 (>=)' },
  { value: SwitchOperator.LTE, label: '小于等于 (<=)' },
  { value: SwitchOperator.CONTAINS, label: '包含' },
  { value: SwitchOperator.NOT_CONTAINS, label: '不包含' },
  { value: SwitchOperator.IS_EMPTY, label: '为空' },
  { value: SwitchOperator.IS_NOT_EMPTY, label: '不为空' },
  { value: SwitchOperator.REGEX, label: '正则匹配' },
];

const targetTypeOptions = [
  { value: 'node' as TargetType, label: '节点属性' },
  { value: 'fixed' as TargetType, label: '固定值' },
];

const cascaderOptions = computed<CascaderOption[]>(() => buildCascaderOptions(upstreamNodes.value));

const hasUpstreamNodes = computed(() => upstreamNodes.value.length > 0);

const getSourceDisplay = (rule: SwitchRule): string => {
  if (!rule.sourceNodeId) return '选择源属性...';
  const node = upstreamNodes.value.find((n) => n.id === rule.sourceNodeId);
  if (!node) return '选择源属性...';
  if (rule.sourceFieldPath) {
    return `${node.label}.${rule.sourceFieldPath}`;
  }
  return node.label;
};

const getTargetDisplay = (rule: SwitchRule): string => {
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

const getOperatorLabel = (operator: SwitchOperator): string => {
  const option = operatorOptions.find((o) => o.value === operator);
  return option ? option.label : operator;
};

const getRulePreview = (rule: SwitchRule): string => {
  const source = getSourceDisplay(rule);
  const operator = getOperatorLabel(rule.operator);
  if (operator === '为空' || operator === '不为空') {
    return `${source} ${operator}`;
  }
  const target = getTargetDisplay(rule);
  return `${source} ${operator} ${target}`;
};

const userGuideText = computed(() => {
  const count = switchRules.value.filter(isSwitchRule).length;
  if (count === 0) return '请添加至少一条条件规则';
  return '条件按从上到下顺序匹配，匹配成功后输出到对应端口';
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

const handleSourceOptionClick = (ruleIndex: number, rule: SwitchRule, option: CascaderOption) => {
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

const handleTargetOptionClick = (ruleIndex: number, rule: SwitchRule, option: CascaderOption) => {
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

const handleTargetTypeChange = (ruleIndex: number, rule: SwitchRule, value: TargetType) => {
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
  const count = switchRules.value.filter(isSwitchRule).length + 1;
  const newRule: SwitchRule = {
    id: generateId('switch-rule'),
    label: `条件 ${count}`,
    operator: SwitchOperator.EQ,
    targetType: 'fixed',
    fixedValue: '',
    enabled: true,
  };
  switchRules.value = [...switchRules.value, newRule];
};

const updateRule = (index: number, rule: SwitchRule) => {
  const newList = [...switchRules.value];
  newList[index] = rule;
  switchRules.value = newList;
};

const deleteRule = (index: number) => {
  const newList = [...switchRules.value];
  newList.splice(index, 1);
  switchRules.value = newList;
};

const moveRuleUp = (index: number) => {
  if (index <= 0) return;
  const newList = [...switchRules.value];
  [newList[index - 1], newList[index]] = [newList[index], newList[index - 1]];
  switchRules.value = newList;
};

const moveRuleDown = (index: number) => {
  if (index >= switchRules.value.length - 1) return;
  const newList = [...switchRules.value];
  [newList[index], newList[index + 1]] = [newList[index + 1], newList[index]];
  switchRules.value = newList;
};

const toggleRuleEnabled = (index: number, rule: SwitchRule) => {
  updateRule(index, {
    ...rule,
    enabled: !rule.enabled,
  });
};

const isNoTargetOperator = (operator: SwitchOperator): boolean => {
  return operator === SwitchOperator.IS_EMPTY || operator === SwitchOperator.IS_NOT_EMPTY;
};

const groupCollapsedState = ref<Record<string, boolean>>({});

const createRule = (): SwitchRule => {
  const count = switchRules.value.filter(isSwitchRule).length + 1;
  return {
    id: generateId('switch-rule'),
    label: `条件 ${count}`,
    operator: SwitchOperator.EQ,
    targetType: 'fixed',
    fixedValue: '',
    enabled: true,
  };
};

const createConditionGroup = (): SwitchConditionGroup => ({
  id: generateId('group'),
  logic: 'AND',
  rules: [],
  groups: [],
  enabled: true,
});

const addConditionGroup = () => {
  const newGroup = createConditionGroup();
  switchRules.value = [...switchRules.value, newGroup];
};

const toggleGroupCollapse = (groupId: string) => {
  groupCollapsedState.value[groupId] = !groupCollapsedState.value[groupId];
};

const isGroupCollapsed = (groupId: string): boolean => {
  return groupCollapsedState.value[groupId] ?? false;
};

const updateSwitchRules = () => {
  switchRules.value = [...switchRules.value];
};

const updateGroupLogic = (group: SwitchConditionGroup, logic: LogicRelation) => {
  group.logic = logic;
  updateSwitchRules();
};

const toggleGroupEnabled = (group: SwitchConditionGroup) => {
  group.enabled = !group.enabled;
  updateSwitchRules();
};

const addRuleToGroup = (group: SwitchConditionGroup) => {
  const newRule = createRule();
  group.rules.push(newRule);
  updateSwitchRules();
};

const addSubGroup = (parentGroup: SwitchConditionGroup, depth: number) => {
  if (depth >= 3) return;
  const newGroup = createConditionGroup();
  parentGroup.groups.push(newGroup);
  updateSwitchRules();
};

const deleteGroup = (groupId: string, parentList?: SwitchRuleItem[], parentGroup?: SwitchConditionGroup) => {
  if (parentList) {
    const index = parentList.findIndex((item) => item.id === groupId);
    if (index !== -1) {
      parentList.splice(index, 1);
      updateSwitchRules();
    }
  } else if (parentGroup) {
    const index = parentGroup.groups.findIndex((g) => g.id === groupId);
    if (index !== -1) {
      parentGroup.groups.splice(index, 1);
      updateSwitchRules();
    }
  } else {
    const index = switchRules.value.findIndex((item) => item.id === groupId);
    if (index !== -1) {
      const newList = [...switchRules.value];
      newList.splice(index, 1);
      switchRules.value = newList;
    }
  }
};

const deleteRuleFromGroup = (group: SwitchConditionGroup, ruleId: string) => {
  const index = group.rules.findIndex((r) => r.id === ruleId);
  if (index !== -1) {
    group.rules.splice(index, 1);
    updateSwitchRules();
  }
};

const updateRuleInGroup = (group: SwitchConditionGroup, ruleId: string, rule: SwitchRule) => {
  const index = group.rules.findIndex((r) => r.id === ruleId);
  if (index !== -1) {
    group.rules[index] = rule;
    updateSwitchRules();
  }
};

const getGroupDepth = (groupId: string, items: SwitchRuleItem[] = switchRules.value, depth: number = 1): number => {
  for (const item of items) {
    if (item.id === groupId) return depth;
    if (isSwitchConditionGroup(item)) {
      const found = getGroupDepth(groupId, item.groups, depth + 1);
      if (found > 0) return found;
    }
  }
  return 0;
};

const canAddSubGroup = (groupId: string): boolean => {
  const depth = getGroupDepth(groupId);
  return depth < 3;
};

const handleSourceOptionClickInGroup = (group: SwitchConditionGroup, rule: SwitchRule, option: CascaderOption) => {
  const ruleId = rule.id;
  const path = sourceActivePath.value[ruleId] || [];

  if (option.children && option.children.length > 0) {
    sourceActivePath.value[ruleId] = [...path, option.value];
  } else {
    const nodeId = path[0] || option.value;
    const fieldPath = path.length > 1 ? path.slice(1).join('.') : option.value;

    updateRuleInGroup(group, ruleId, {
      ...rule,
      sourceNodeId: nodeId,
      sourceFieldPath: fieldPath || undefined,
    });

    sourcePopoverOpen.value[ruleId] = false;
    sourceActivePath.value[ruleId] = [];
  }
};

const handleTargetOptionClickInGroup = (group: SwitchConditionGroup, rule: SwitchRule, option: CascaderOption) => {
  const ruleId = rule.id;
  const path = targetActivePath.value[ruleId] || [];

  if (option.children && option.children.length > 0) {
    targetActivePath.value[ruleId] = [...path, option.value];
  } else {
    const nodeId = path[0] || option.value;
    const fieldPath = path.length > 1 ? path.slice(1).join('.') : option.value;

    updateRuleInGroup(group, ruleId, {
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

const handleTargetTypeChangeInGroup = (group: SwitchConditionGroup, rule: SwitchRule, value: TargetType) => {
  if (value === 'fixed') {
    updateRuleInGroup(group, rule.id, {
      ...rule,
      targetType: 'fixed',
      targetNodeId: undefined,
      targetFieldPath: undefined,
    });
  } else {
    updateRuleInGroup(group, rule.id, {
      ...rule,
      targetType: 'node',
      fixedValue: undefined,
    });
  }
};
</script>

<template>
  <div class="switch-rule-editor">
    <div class="mb-4">
      <div class="flex items-center justify-between mb-1">
        <h3 class="text-sm font-medium">条件规则</h3>
        <div class="flex items-center gap-2">
          <Button variant="outline" size="sm" class="h-8" @click="addConditionGroup">
            <Plus class="w-4 h-4 mr-1" />
            创建条件组
          </Button>
          <Button variant="outline" size="sm" class="h-8" @click="addRule">
            <Plus class="w-4 h-4 mr-1" />
            添加条件
          </Button>
        </div>
      </div>
      <p class="text-xs text-muted-foreground">
        {{ userGuideText }}
      </p>
    </div>

    <div v-if="switchRules.length > 0" class="space-y-3">
      <template v-for="(item, index) in switchRules" :key="item.id">
        <div v-if="isSwitchRule(item)" :class="cn(
          'bg-white border rounded-lg p-3 shadow-sm transition-opacity',
          !item.enabled && 'opacity-50'
        )">
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center gap-2">
              <GripVertical class="w-4 h-4 text-muted-foreground cursor-grab" />
              <Input
                :model-value="item.label"
                class="w-24 h-6 text-xs"
                @update:model-value="(value) => updateRule(index, { ...item, label: String(value) })"
              />
              <span class="text-xs text-muted-foreground">端口 {{ index + 1 }}</span>
            </div>
            <div class="flex items-center gap-1">
              <div class="flex items-center gap-1 mr-2">
                <span class="text-xs text-muted-foreground">启用</span>
                <Switch
                  :checked="item.enabled"
                  @update:checked="toggleRuleEnabled(index, item)"
                />
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                class="shrink-0 text-muted-foreground hover:text-foreground"
                :disabled="index === 0"
                @click="moveRuleUp(index)"
              >
                <ArrowUp class="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                class="shrink-0 text-muted-foreground hover:text-foreground"
                :disabled="index === switchRules.length - 1"
                @click="moveRuleDown(index)"
              >
                <ArrowDown class="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                class="shrink-0 text-muted-foreground hover:text-destructive"
                @click="deleteRule(index)"
              >
                <X class="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div class="space-y-3">
            <div class="grid grid-cols-[1fr,auto,1fr] gap-2 items-center">
              <Popover
                :open="sourcePopoverOpen[item.id]"
                @update:open="(v: boolean) => { sourcePopoverOpen[item.id] = v; if (!v) sourceActivePath[item.id] = []; }"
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
                      item.sourceNodeId ? 'border-blue-300 bg-blue-50/50 text-blue-700' : 'border-input bg-transparent text-muted-foreground'
                    )"
                  >
                    <span class="truncate flex items-center gap-1">
                      <Link v-if="item.sourceNodeId" class="w-3 h-3" />
                      <span>{{ getSourceDisplay(item) }}</span>
                    </span>
                    <ChevronDown class="w-3 h-3 opacity-50 shrink-0" />
                  </button>
                </PopoverTrigger>
                <PopoverContent class="w-64 p-0" align="start">
                  <div class="p-2">
                    <div
                      v-if="(sourceActivePath[item.id] || []).length > 0"
                      class="flex items-center gap-1 px-2 py-1.5 text-sm text-muted-foreground border-b mb-2 cursor-pointer hover:bg-accent rounded"
                      @click="handleSourceGoBack(item.id)"
                    >
                      <ChevronRight class="w-4 h-4 rotate-180" />
                      <span>返回上一级</span>
                    </div>
                    <div class="max-h-48 overflow-y-auto">
                      <div
                        v-for="option in getSourceCurrentOptions(item.id)"
                        :key="option.value"
                        class="flex items-center justify-between px-2 py-1.5 text-sm rounded cursor-pointer hover:bg-accent hover:text-accent-foreground"
                        @click="handleSourceOptionClick(index, item, option)"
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
                :model-value="item.operator"
                @update:model-value="(value) => updateRule(index, { ...item, operator: value as SwitchOperator })"
              >
                <SelectTrigger class="w-32 h-8 text-xs">
                  <SelectValue placeholder="运算符" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="option in operatorOptions" :key="option.value" :value="option.value">
                    {{ option.label }}
                  </SelectItem>
                </SelectContent>
              </Select>

              <div v-if="!isNoTargetOperator(item.operator)" class="w-full flex gap-1">
                <Select
                  :model-value="item.targetType"
                  @update:model-value="(value) => handleTargetTypeChange(index, item, value as TargetType)"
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
                  v-if="item.targetType === 'fixed'"
                  :model-value="item.fixedValue ?? ''"
                  placeholder="输入固定值"
                  class="flex-1 h-8 text-xs"
                  @update:model-value="(value) => updateRule(index, { ...item, fixedValue: value })"
                />

                <Popover
                  v-else
                  :open="targetPopoverOpen[item.id]"
                  @update:open="(v: boolean) => { targetPopoverOpen[item.id] = v; if (!v) targetActivePath[item.id] = []; }"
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
                        item.targetNodeId ? 'border-blue-300 bg-blue-50/50 text-blue-700' : 'border-input bg-transparent text-muted-foreground'
                      )"
                    >
                      <span class="truncate flex items-center gap-1">
                        <Link v-if="item.targetNodeId" class="w-3 h-3" />
                        <span>{{ getTargetDisplay(item) }}</span>
                      </span>
                      <ChevronDown class="w-3 h-3 opacity-50 shrink-0" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent class="w-64 p-0" align="start">
                    <div class="p-2">
                      <div
                        v-if="(targetActivePath[item.id] || []).length > 0"
                        class="flex items-center gap-1 px-2 py-1.5 text-sm text-muted-foreground border-b mb-2 cursor-pointer hover:bg-accent rounded"
                        @click="handleTargetGoBack(item.id)"
                      >
                        <ChevronRight class="w-4 h-4 rotate-180" />
                        <span>返回上一级</span>
                      </div>
                      <div class="max-h-48 overflow-y-auto">
                        <div
                          v-for="option in getTargetCurrentOptions(item.id)"
                          :key="option.value"
                          class="flex items-center justify-between px-2 py-1.5 text-sm rounded cursor-pointer hover:bg-accent hover:text-accent-foreground"
                          @click="handleTargetOptionClick(index, item, option)"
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
              <div v-else class="w-full h-8 flex items-center text-xs text-muted-foreground">
                此运算符无需目标值
              </div>
            </div>

            <div class="text-xs text-muted-foreground bg-gray-50 rounded px-2 py-1.5">
              预览: {{ getRulePreview(item) }}
            </div>
          </div>
        </div>

        <div v-else-if="isSwitchConditionGroup(item)" :class="cn(
          'condition-group border rounded-lg p-3 bg-gray-50 shadow-sm transition-opacity',
          !item.enabled && 'opacity-50'
        )">
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon-sm"
                class="shrink-0 h-5 w-5"
                @click="toggleGroupCollapse(item.id)"
              >
                <ChevronRight v-if="isGroupCollapsed(item.id)" class="w-4 h-4" />
                <ChevronDown v-else class="w-4 h-4" />
              </Button>
              <span class="text-xs font-medium">条件组</span>
              <Select
                :model-value="item.logic"
                @update:model-value="(value) => updateGroupLogic(item, value as LogicRelation)"
              >
                <SelectTrigger class="w-20 h-6 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AND">AND</SelectItem>
                  <SelectItem value="OR">OR</SelectItem>
                </SelectContent>
              </Select>
              <div class="flex items-center gap-1">
                <span class="text-xs text-muted-foreground">启用</span>
                <Switch
                  :checked="item.enabled"
                  @update:checked="toggleGroupEnabled(item)"
                />
              </div>
            </div>
            <div class="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                class="h-6 text-xs"
                :disabled="isGroupCollapsed(item.id)"
                @click="addRuleToGroup(item)"
              >
                <Plus class="w-3 h-3 mr-1" />
                添加条件
              </Button>
              <Button
                variant="outline"
                size="sm"
                class="h-6 text-xs"
                :disabled="!canAddSubGroup(item.id) || isGroupCollapsed(item.id)"
                @click="addSubGroup(item, getGroupDepth(item.id))"
              >
                <Plus class="w-3 h-3 mr-1" />
                添加子组
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                class="shrink-0 text-muted-foreground hover:text-destructive"
                @click="deleteGroup(item.id)"
              >
                <X class="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div v-show="!isGroupCollapsed(item.id)" class="space-y-2 pl-4 border-l-2 border-gray-200">
            <template v-for="(rule, ruleIndex) in item.rules" :key="rule.id">
              <div :class="cn(
                'bg-white border rounded-lg p-2 shadow-sm transition-opacity',
                !rule.enabled && 'opacity-50'
              )">
                <div class="flex items-center justify-between mb-2">
                  <div class="flex items-center gap-2">
                    <GripVertical class="w-3 h-3 text-muted-foreground cursor-grab" />
                    <Input
                      :model-value="rule.label"
                      class="w-20 h-5 text-xs"
                      @update:model-value="(value) => updateRuleInGroup(item, rule.id, { ...rule, label: String(value) })"
                    />
                  </div>
                  <div class="flex items-center gap-1">
                    <div class="flex items-center gap-1 mr-1">
                      <span class="text-xs text-muted-foreground">启用</span>
                      <Switch
                        :checked="rule.enabled"
                        @update:checked="() => { rule.enabled = !rule.enabled; updateSwitchRules(); }"
                      />
                    </div>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      class="shrink-0 text-muted-foreground hover:text-destructive h-5 w-5"
                      @click="deleteRuleFromGroup(item, rule.id)"
                    >
                      <X class="w-3 h-3" />
                    </Button>
                  </div>
                </div>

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
                          'flex h-6 w-full items-center justify-between whitespace-nowrap rounded-md border px-2 py-1 text-xs shadow-sm',
                          'hover:bg-accent hover:text-accent-foreground',
                          'focus:outline-none focus:ring-1 focus:ring-ring',
                          !hasUpstreamNodes ? 'opacity-50 cursor-not-allowed' : '',
                          rule.sourceNodeId ? 'border-blue-300 bg-blue-50/50 text-blue-700' : 'border-input bg-transparent text-muted-foreground'
                        )"
                      >
                        <span class="truncate flex items-center gap-1">
                          <Link v-if="rule.sourceNodeId" class="w-2.5 h-2.5" />
                          <span>{{ getSourceDisplay(rule) }}</span>
                        </span>
                        <ChevronDown class="w-2.5 h-2.5 opacity-50 shrink-0" />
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
                            @click="handleSourceOptionClickInGroup(item, rule, option)"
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
                    @update:model-value="(value) => updateRuleInGroup(item, rule.id, { ...rule, operator: value as SwitchOperator })"
                  >
                    <SelectTrigger class="w-28 h-6 text-xs">
                      <SelectValue placeholder="运算符" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem v-for="option in operatorOptions" :key="option.value" :value="option.value">
                        {{ option.label }}
                      </SelectItem>
                    </SelectContent>
                  </Select>

                  <div v-if="!isNoTargetOperator(rule.operator)" class="w-full flex gap-1">
                    <Select
                      :model-value="rule.targetType"
                      @update:model-value="(value) => handleTargetTypeChangeInGroup(item, rule, value as TargetType)"
                    >
                      <SelectTrigger class="w-16 h-6 text-xs shrink-0">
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
                      class="flex-1 h-6 text-xs"
                      @update:model-value="(value) => updateRuleInGroup(item, rule.id, { ...rule, fixedValue: value })"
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
                            'flex h-6 flex-1 items-center justify-between whitespace-nowrap rounded-md border px-2 py-1 text-xs shadow-sm',
                            'hover:bg-accent hover:text-accent-foreground',
                            'focus:outline-none focus:ring-1 focus:ring-ring',
                            !hasUpstreamNodes ? 'opacity-50 cursor-not-allowed' : '',
                            rule.targetNodeId ? 'border-blue-300 bg-blue-50/50 text-blue-700' : 'border-input bg-transparent text-muted-foreground'
                          )"
                        >
                          <span class="truncate flex items-center gap-1">
                            <Link v-if="rule.targetNodeId" class="w-2.5 h-2.5" />
                            <span>{{ getTargetDisplay(rule) }}</span>
                          </span>
                          <ChevronDown class="w-2.5 h-2.5 opacity-50 shrink-0" />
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
                              @click="handleTargetOptionClickInGroup(item, rule, option)"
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
                  <div v-else class="w-full h-6 flex items-center text-xs text-muted-foreground">
                    无需目标值
                  </div>
                </div>
              </div>
            </template>

            <template v-for="subGroup in item.groups" :key="subGroup.id">
              <div :class="cn(
                'condition-group border rounded-lg p-2 bg-white shadow-sm transition-opacity',
                !subGroup.enabled && 'opacity-50'
              )">
                <div class="flex items-center justify-between mb-2">
                  <div class="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      class="shrink-0 h-4 w-4"
                      @click="toggleGroupCollapse(subGroup.id)"
                    >
                      <ChevronRight v-if="isGroupCollapsed(subGroup.id)" class="w-3 h-3" />
                      <ChevronDown v-else class="w-3 h-3" />
                    </Button>
                    <span class="text-xs font-medium">子组</span>
                    <Select
                      :model-value="subGroup.logic"
                      @update:model-value="(value) => updateGroupLogic(subGroup, value as LogicRelation)"
                    >
                      <SelectTrigger class="w-16 h-5 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="AND">AND</SelectItem>
                        <SelectItem value="OR">OR</SelectItem>
                      </SelectContent>
                    </Select>
                    <div class="flex items-center gap-1">
                      <Switch
                        :checked="subGroup.enabled"
                        @update:checked="toggleGroupEnabled(subGroup)"
                      />
                    </div>
                  </div>
                  <div class="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      class="h-5 text-xs px-2"
                      :disabled="isGroupCollapsed(subGroup.id)"
                      @click="addRuleToGroup(subGroup)"
                    >
                      <Plus class="w-2.5 h-2.5 mr-0.5" />
                      条件
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      class="h-5 text-xs px-2"
                      :disabled="!canAddSubGroup(subGroup.id) || isGroupCollapsed(subGroup.id)"
                      @click="addSubGroup(subGroup, getGroupDepth(subGroup.id))"
                    >
                      <Plus class="w-2.5 h-2.5 mr-0.5" />
                      子组
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      class="shrink-0 text-muted-foreground hover:text-destructive h-4 w-4"
                      @click="deleteGroup(subGroup.id, undefined, item)"
                    >
                      <X class="w-3 h-3" />
                    </Button>
                  </div>
                </div>

                <div v-show="!isGroupCollapsed(subGroup.id)" class="space-y-2 pl-3 border-l-2 border-gray-300">
                  <template v-for="(rule, ruleIndex) in subGroup.rules" :key="rule.id">
                    <div :class="cn(
                      'bg-gray-50 border rounded p-1.5 shadow-sm transition-opacity',
                      !rule.enabled && 'opacity-50'
                    )">
                      <div class="flex items-center justify-between mb-1">
                        <div class="flex items-center gap-1">
                          <Input
                            :model-value="rule.label"
                            class="w-16 h-4 text-xs"
                            @update:model-value="(value) => updateRuleInGroup(subGroup, rule.id, { ...rule, label: String(value) })"
                          />
                        </div>
                        <div class="flex items-center gap-1">
                          <Switch
                            :checked="rule.enabled"
                            @update:checked="() => { rule.enabled = !rule.enabled; updateSwitchRules(); }"
                          />
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            class="shrink-0 text-muted-foreground hover:text-destructive h-4 w-4"
                            @click="deleteRuleFromGroup(subGroup, rule.id)"
                          >
                            <X class="w-2.5 h-2.5" />
                          </Button>
                        </div>
                      </div>

                      <div class="grid grid-cols-[1fr,auto,1fr] gap-1 items-center">
                        <Popover
                          :open="sourcePopoverOpen[rule.id]"
                          @update:open="(v: boolean) => { sourcePopoverOpen[rule.id] = v; if (!v) sourceActivePath[rule.id] = []; }"
                        >
                          <PopoverTrigger as-child>
                            <button
                              type="button"
                              :disabled="!hasUpstreamNodes"
                              :class="cn(
                                'flex h-5 w-full items-center justify-between whitespace-nowrap rounded border px-1.5 py-0.5 text-xs',
                                'hover:bg-accent hover:text-accent-foreground',
                                'focus:outline-none focus:ring-1 focus:ring-ring',
                                !hasUpstreamNodes ? 'opacity-50 cursor-not-allowed' : '',
                                rule.sourceNodeId ? 'border-blue-300 bg-blue-50/50 text-blue-700' : 'border-input bg-transparent text-muted-foreground'
                              )"
                            >
                              <span class="truncate text-xs">{{ getSourceDisplay(rule) }}</span>
                              <ChevronDown class="w-2 h-2 opacity-50 shrink-0" />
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
                                  @click="handleSourceOptionClickInGroup(subGroup, rule, option)"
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
                          @update:model-value="(value) => updateRuleInGroup(subGroup, rule.id, { ...rule, operator: value as SwitchOperator })"
                        >
                          <SelectTrigger class="w-24 h-5 text-xs">
                            <SelectValue placeholder="运算符" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem v-for="option in operatorOptions" :key="option.value" :value="option.value">
                              {{ option.label }}
                            </SelectItem>
                          </SelectContent>
                        </Select>

                        <div v-if="!isNoTargetOperator(rule.operator)" class="w-full flex gap-1">
                          <Select
                            :model-value="rule.targetType"
                            @update:model-value="(value) => handleTargetTypeChangeInGroup(subGroup, rule, value as TargetType)"
                          >
                            <SelectTrigger class="w-14 h-5 text-xs shrink-0">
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
                            placeholder="固定值"
                            class="flex-1 h-5 text-xs"
                            @update:model-value="(value) => updateRuleInGroup(subGroup, rule.id, { ...rule, fixedValue: value })"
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
                                  'flex h-5 flex-1 items-center justify-between whitespace-nowrap rounded border px-1.5 py-0.5 text-xs',
                                  'hover:bg-accent hover:text-accent-foreground',
                                  'focus:outline-none focus:ring-1 focus:ring-ring',
                                  !hasUpstreamNodes ? 'opacity-50 cursor-not-allowed' : '',
                                  rule.targetNodeId ? 'border-blue-300 bg-blue-50/50 text-blue-700' : 'border-input bg-transparent text-muted-foreground'
                                )"
                              >
                                <span class="truncate text-xs">{{ getTargetDisplay(rule) }}</span>
                                <ChevronDown class="w-2 h-2 opacity-50 shrink-0" />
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
                                    @click="handleTargetOptionClickInGroup(subGroup, rule, option)"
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
                        <div v-else class="w-full h-5 flex items-center text-xs text-muted-foreground">
                          无需目标值
                        </div>
                      </div>
                    </div>
                  </template>

                  <template v-for="subSubGroup in subGroup.groups" :key="subSubGroup.id">
                    <div :class="cn(
                      'condition-group border rounded-lg p-1.5 bg-gray-100 shadow-sm transition-opacity',
                      !subSubGroup.enabled && 'opacity-50'
                    )">
                      <div class="flex items-center justify-between mb-1">
                        <div class="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            class="shrink-0 h-3 w-3"
                            @click="toggleGroupCollapse(subSubGroup.id)"
                          >
                            <ChevronRight v-if="isGroupCollapsed(subSubGroup.id)" class="w-2.5 h-2.5" />
                            <ChevronDown v-else class="w-2.5 h-2.5" />
                          </Button>
                          <span class="text-xs font-medium">嵌套组</span>
                          <Select
                            :model-value="subSubGroup.logic"
                            @update:model-value="(value) => updateGroupLogic(subSubGroup, value as LogicRelation)"
                          >
                            <SelectTrigger class="w-14 h-4 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="AND">AND</SelectItem>
                              <SelectItem value="OR">OR</SelectItem>
                            </SelectContent>
                          </Select>
                          <Switch
                            :checked="subSubGroup.enabled"
                            @update:checked="toggleGroupEnabled(subSubGroup)"
                          />
                        </div>
                        <div class="flex items-center gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            class="h-4 text-xs px-1.5"
                            :disabled="isGroupCollapsed(subSubGroup.id)"
                            @click="addRuleToGroup(subSubGroup)"
                          >
                            <Plus class="w-2 h-2" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            class="shrink-0 text-muted-foreground hover:text-destructive h-3 w-3"
                            @click="deleteGroup(subSubGroup.id, undefined, subGroup)"
                          >
                            <X class="w-2.5 h-2.5" />
                          </Button>
                        </div>
                      </div>

                      <div v-show="!isGroupCollapsed(subSubGroup.id)" class="space-y-1 pl-2 border-l-2 border-gray-400">
                        <template v-for="(rule, ruleIndex) in subSubGroup.rules" :key="rule.id">
                          <div :class="cn(
                            'bg-white border rounded p-1 shadow-sm transition-opacity text-xs',
                            !rule.enabled && 'opacity-50'
                          )">
                            <div class="flex items-center justify-between mb-0.5">
                              <Input
                                :model-value="rule.label"
                                class="w-14 h-3 text-xs"
                                @update:model-value="(value) => updateRuleInGroup(subSubGroup, rule.id, { ...rule, label: String(value) })"
                              />
                              <div class="flex items-center gap-0.5">
                                <Switch
                                  :checked="rule.enabled"
                                  @update:checked="() => { rule.enabled = !rule.enabled; updateSwitchRules(); }"
                                />
                                <Button
                                  variant="ghost"
                                  size="icon-sm"
                                  class="shrink-0 text-muted-foreground hover:text-destructive h-3 w-3"
                                  @click="deleteRuleFromGroup(subSubGroup, rule.id)"
                                >
                                  <X class="w-2 h-2" />
                                </Button>
                              </div>
                            </div>

                            <div class="grid grid-cols-[1fr,auto,1fr] gap-1 items-center">
                              <Popover
                                :open="sourcePopoverOpen[rule.id]"
                                @update:open="(v: boolean) => { sourcePopoverOpen[rule.id] = v; if (!v) sourceActivePath[rule.id] = []; }"
                              >
                                <PopoverTrigger as-child>
                                  <button
                                    type="button"
                                    :disabled="!hasUpstreamNodes"
                                    :class="cn(
                                      'flex h-4 w-full items-center justify-between whitespace-nowrap rounded border px-1 py-0.5 text-xs',
                                      'hover:bg-accent hover:text-accent-foreground',
                                      'focus:outline-none focus:ring-1 focus:ring-ring',
                                      !hasUpstreamNodes ? 'opacity-50 cursor-not-allowed' : '',
                                      rule.sourceNodeId ? 'border-blue-300 bg-blue-50/50 text-blue-700' : 'border-input bg-transparent text-muted-foreground'
                                    )"
                                  >
                                    <span class="truncate">{{ getSourceDisplay(rule) }}</span>
                                    <ChevronDown class="w-2 h-2 opacity-50 shrink-0" />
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
                                        @click="handleSourceOptionClickInGroup(subSubGroup, rule, option)"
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
                                @update:model-value="(value) => updateRuleInGroup(subSubGroup, rule.id, { ...rule, operator: value as SwitchOperator })"
                              >
                                <SelectTrigger class="w-20 h-4 text-xs">
                                  <SelectValue placeholder="运算符" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem v-for="option in operatorOptions" :key="option.value" :value="option.value">
                                    {{ option.label }}
                                  </SelectItem>
                                </SelectContent>
                              </Select>

                              <div v-if="!isNoTargetOperator(rule.operator)" class="w-full flex gap-1">
                                <Select
                                  :model-value="rule.targetType"
                                  @update:model-value="(value) => handleTargetTypeChangeInGroup(subSubGroup, rule, value as TargetType)"
                                >
                                  <SelectTrigger class="w-12 h-4 text-xs shrink-0">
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
                                  placeholder="值"
                                  class="flex-1 h-4 text-xs"
                                  @update:model-value="(value) => updateRuleInGroup(subSubGroup, rule.id, { ...rule, fixedValue: value })"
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
                                        'flex h-4 flex-1 items-center justify-between whitespace-nowrap rounded border px-1 py-0.5 text-xs',
                                        'hover:bg-accent hover:text-accent-foreground',
                                        'focus:outline-none focus:ring-1 focus:ring-ring',
                                        !hasUpstreamNodes ? 'opacity-50 cursor-not-allowed' : '',
                                        rule.targetNodeId ? 'border-blue-300 bg-blue-50/50 text-blue-700' : 'border-input bg-transparent text-muted-foreground'
                                      )"
                                    >
                                      <span class="truncate">{{ getTargetDisplay(rule) }}</span>
                                      <ChevronDown class="w-2 h-2 opacity-50 shrink-0" />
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
                                          @click="handleTargetOptionClickInGroup(subSubGroup, rule, option)"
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
                              <div v-else class="w-full h-4 flex items-center text-xs text-muted-foreground">
                                无需值
                              </div>
                            </div>
                          </div>
                        </template>
                      </div>
                    </div>
                  </template>
                </div>
              </div>
            </template>
          </div>
        </div>
      </template>
    </div>

    <div
      v-else
      class="flex flex-col items-center justify-center py-8 border rounded-lg border-dashed bg-gray-50/50"
    >
      <p class="text-sm text-muted-foreground mb-2">暂无条件规则</p>
      <p class="text-xs text-muted-foreground/70">点击上方按钮添加条件或创建条件组</p>
    </div>

    <div class="mt-4 p-3 bg-gray-50 rounded-lg border">
      <div class="flex items-center justify-between">
        <div>
          <h4 class="text-sm font-medium">默认输出</h4>
          <p class="text-xs text-muted-foreground">当所有条件都不匹配时，输出到默认端口</p>
        </div>
        <Switch
          :checked="defaultOutputEnabled"
          @update:checked="(value: boolean) => defaultOutputEnabled = value"
        />
      </div>
    </div>

    <div
      v-if="!hasUpstreamNodes && switchRules.length > 0"
      class="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded-lg"
    >
      <p class="text-xs text-yellow-700">提示：当前节点没有上游连接，无法选择节点属性。请先连接上游节点。</p>
    </div>
  </div>
</template>
