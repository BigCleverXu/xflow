import type {
  NodeExecutor,
  NodeExecutionContext,
  NodeExecutionResult,
} from '@/modules/workflow/executors/node-executor.interface';
import { nodeRegistry } from '@/modules/workflow/executors/node-executor.registry';
import { createNodeLogger } from '@/modules/workflow/executors/utils/node-execution-logger';

enum ConditionOperator {
  GT = '>',
  LT = '<',
  EQ = '==',
  NE = '!=',
  GTE = '>=',
  LTE = '<=',
  CONTAINS = '包含',
  NOT_CONTAINS = '不包含',
  IS_EMPTY = 'is_empty',
  IS_NOT_EMPTY = 'is_not_empty',
}

type TargetType = 'node' | 'fixed';
type LogicRelation = 'AND' | 'OR';

interface SwitchRule {
  id: string;
  label: string;
  sourceNodeId?: string;
  sourceFieldPath?: string;
  sourceDataType?: string;
  operator: ConditionOperator;
  targetType: TargetType;
  targetNodeId?: string;
  targetFieldPath?: string;
  fixedValue?: any;
}

interface SwitchConditionGroup {
  id: string;
  label?: string;
  logic: LogicRelation;
  rules: SwitchRule[];
}

type SwitchRuleItem = SwitchRule | SwitchConditionGroup;

function isSwitchRule(item: SwitchRuleItem): item is SwitchRule {
  return 'operator' in item;
}

function isSwitchConditionGroup(
  item: SwitchRuleItem,
): item is SwitchConditionGroup {
  return 'logic' in item && 'rules' in item;
}

function getNestedValue(obj: any, path: string): any {
  if (!path) return obj;
  const keys = path.split('.');
  let result = obj;
  for (const key of keys) {
    if (result === null || result === undefined) return undefined;
    result = result[key];
  }
  return result;
}

function convertToType(
  value: any,
  targetType: 'boolean' | 'number' | 'string',
): any {
  if (value === undefined || value === null) return value;

  switch (targetType) {
    case 'boolean':
      if (typeof value === 'boolean') return value;
      if (typeof value === 'string') {
        if (value === 'true') return true;
        if (value === 'false') return false;
      }
      return value;
    case 'number':
      if (typeof value === 'number') return value;
      if (typeof value === 'string') {
        const num = Number(value);
        if (!isNaN(num)) return num;
      }
      return value;
    case 'string':
      return String(value);
    default:
      return value;
  }
}

function compareWithOperator(
  sourceValue: any,
  targetValue: any,
  operator: ConditionOperator,
): { result: boolean; error?: string } {
  const sourceNum = Number(sourceValue);
  const targetNum = Number(targetValue);

  switch (operator) {
    case ConditionOperator.EQ:
      return { result: sourceValue === targetValue };
    case ConditionOperator.NE:
      return { result: sourceValue !== targetValue };
    case ConditionOperator.GT:
      return {
        result: !isNaN(sourceNum) && !isNaN(targetNum) && sourceNum > targetNum,
      };
    case ConditionOperator.LT:
      return {
        result: !isNaN(sourceNum) && !isNaN(targetNum) && sourceNum < targetNum,
      };
    case ConditionOperator.GTE:
      return {
        result:
          !isNaN(sourceNum) && !isNaN(targetNum) && sourceNum >= targetNum,
      };
    case ConditionOperator.LTE:
      return {
        result:
          !isNaN(sourceNum) && !isNaN(targetNum) && sourceNum <= targetNum,
      };
    case ConditionOperator.CONTAINS:
      if (typeof sourceValue === 'string' && typeof targetValue === 'string') {
        return { result: sourceValue.includes(targetValue) };
      }
      if (Array.isArray(sourceValue)) {
        return { result: sourceValue.includes(targetValue) };
      }
      return { result: false };
    case ConditionOperator.NOT_CONTAINS:
      if (typeof sourceValue === 'string' && typeof targetValue === 'string') {
        return { result: !sourceValue.includes(targetValue) };
      }
      if (Array.isArray(sourceValue)) {
        return { result: !sourceValue.includes(targetValue) };
      }
      return { result: true };
    case ConditionOperator.IS_EMPTY:
      if (sourceValue === null || sourceValue === undefined) {
        return { result: true };
      }
      if (typeof sourceValue === 'string' && sourceValue === '') {
        return { result: true };
      }
      if (Array.isArray(sourceValue) && sourceValue.length === 0) {
        return { result: true };
      }
      return { result: false };
    case ConditionOperator.IS_NOT_EMPTY:
      if (sourceValue === null || sourceValue === undefined) {
        return { result: false };
      }
      if (typeof sourceValue === 'string' && sourceValue === '') {
        return { result: false };
      }
      if (Array.isArray(sourceValue) && sourceValue.length === 0) {
        return { result: false };
      }
      return { result: true };
    default:
      return { result: false };
  }
}

function evaluateSwitchRule(
  rule: SwitchRule,
  outputCache: Map<string, any>,
  inputData: any,
): { result: boolean; error?: string } {
  let sourceValue: any;

  if (rule.sourceNodeId) {
    const nodeOutput = outputCache.get(rule.sourceNodeId);
    if (nodeOutput === undefined) {
      return {
        result: false,
        error: `无法获取节点 ${rule.sourceNodeId} 的输出`,
      };
    }
    sourceValue = rule.sourceFieldPath
      ? getNestedValue(nodeOutput, rule.sourceFieldPath)
      : nodeOutput;
  } else {
    sourceValue = inputData;
  }

  let targetValue: any;
  if (rule.targetType === 'fixed') {
    targetValue = rule.fixedValue;
    if (
      sourceValue !== undefined &&
      sourceValue !== null &&
      targetValue !== undefined
    ) {
      const sourceType = typeof sourceValue;
      if (
        sourceType === 'boolean' ||
        sourceType === 'number' ||
        sourceType === 'string'
      ) {
        targetValue = convertToType(targetValue, sourceType);
      }
    }
  } else if (rule.targetNodeId) {
    const nodeOutput = outputCache.get(rule.targetNodeId);
    if (nodeOutput === undefined) {
      return {
        result: false,
        error: `无法获取节点 ${rule.targetNodeId} 的输出`,
      };
    }
    targetValue = rule.targetFieldPath
      ? getNestedValue(nodeOutput, rule.targetFieldPath)
      : nodeOutput;
  }

  return compareWithOperator(sourceValue, targetValue, rule.operator);
}

function evaluateConditionGroup(
  group: SwitchConditionGroup,
  outputCache: Map<string, any>,
  inputData: any,
): { result: boolean; errors: string[] } {
  const errors: string[] = [];
  const results: boolean[] = [];

  for (const rule of group.rules) {
    const evalResult = evaluateSwitchRule(rule, outputCache, inputData);
    if (evalResult.error) {
      errors.push(evalResult.error);
    }
    results.push(evalResult.result);
  }

  if (results.length === 0) {
    return { result: false, errors };
  }

  let finalResult: boolean;
  if (group.logic === 'OR') {
    finalResult = results.some((r) => r);
  } else {
    finalResult = results.every((r) => r);
  }

  return { result: finalResult, errors };
}

function collectReferencedData(
  switchRules: SwitchRuleItem[],
  outputCache: Map<string, any>,
  nodeIdToTextMap: Record<string, string> | undefined,
): Record<string, any> {
  const logInputData: Record<string, any> = {};
  const collectedKeys = new Set<string>();

  for (const ruleItem of switchRules) {
    const rules: SwitchRule[] = isSwitchConditionGroup(ruleItem)
      ? ruleItem.rules
      : [ruleItem as SwitchRule];

    for (const rule of rules) {
      if (rule.sourceNodeId) {
        const sourceNodeText =
          nodeIdToTextMap?.[rule.sourceNodeId] || rule.sourceNodeId;
        const key = rule.sourceFieldPath
          ? `${sourceNodeText}.${rule.sourceFieldPath}`
          : sourceNodeText;

        if (!collectedKeys.has(key)) {
          const nodeOutput = outputCache.get(rule.sourceNodeId);
          const value = rule.sourceFieldPath
            ? getNestedValue(nodeOutput, rule.sourceFieldPath)
            : nodeOutput;
          logInputData[key] = value;
          collectedKeys.add(key);
        }
      }

      if (rule.targetType === 'node' && rule.targetNodeId) {
        const targetNodeText =
          nodeIdToTextMap?.[rule.targetNodeId] || rule.targetNodeId;
        const key = rule.targetFieldPath
          ? `${targetNodeText}.${rule.targetFieldPath}`
          : targetNodeText;

        if (!collectedKeys.has(key)) {
          const nodeOutput = outputCache.get(rule.targetNodeId);
          const value = rule.targetFieldPath
            ? getNestedValue(nodeOutput, rule.targetFieldPath)
            : nodeOutput;
          logInputData[key] = value;
          collectedKeys.add(key);
        }
      }
    }
  }

  return logInputData;
}

export const executeSwitchNode: NodeExecutor = async (
  context: NodeExecutionContext,
): Promise<NodeExecutionResult> => {
  const logger = createNodeLogger(context, { logInputData: false });
  const { switchRules = [] } = context.properties;

  if (!switchRules || switchRules.length === 0) {
    const outputData = {
      matchedIndex: -1,
      matchedLabel: '默认',
      matchedPath: '默认',
    };
    const message = logger.buildSuccessMessage('无规则配置');
    logger.logWarning(message);
    await logger.logSuccess(outputData, message);

    return {
      success: true,
      outputData,
      logs: logger.getLogs(),
    };
  }

  const allErrors: string[] = [];
  const ruleResults: Array<{ index: number; result: boolean; label: string }> =
    [];

  for (let i = 0; i < switchRules.length; i++) {
    const ruleItem = switchRules[i] as SwitchRuleItem;

    if (isSwitchRule(ruleItem)) {
      const evalResult = evaluateSwitchRule(
        ruleItem,
        context.outputCache,
        context.inputData,
      );
      if (evalResult.error) {
        allErrors.push(evalResult.error);
        logger.logWarning(
          `规则 ${i + 1} (${ruleItem.label}): ${evalResult.error}`,
        );
      }
      ruleResults.push({
        index: i,
        result: evalResult.result,
        label: ruleItem.label,
      });
      logger.logDebug(
        `规则 ${i + 1} (${ruleItem.label}): ${evalResult.result ? '匹配' : '未匹配'}`,
      );
    } else if (isSwitchConditionGroup(ruleItem)) {
      const groupResult = evaluateConditionGroup(
        ruleItem,
        context.outputCache,
        context.inputData,
      );
      allErrors.push(...groupResult.errors);
      groupResult.errors.forEach((err) => {
        logger.logWarning(`条件组 ${i + 1}: ${err}`);
      });
      const groupLabel = ruleItem.label || ruleItem.id;
      ruleResults.push({
        index: i,
        result: groupResult.result,
        label: groupLabel,
      });
      logger.logDebug(
        `条件组 ${i + 1}: ${groupResult.result ? '匹配' : '未匹配'}`,
      );
    }
  }

  let matchedIndex: number = -1;
  let matchedLabel: string = '默认';

  const firstMatched = ruleResults.find((r) => r.result);
  if (firstMatched) {
    matchedIndex = firstMatched.index;
    matchedLabel = firstMatched.label;
    logger.logDebug('OR 逻辑: 找到匹配规则，输出到对应端口');
  } else {
    logger.logDebug('OR 逻辑: 无匹配规则，使用默认输出');
  }

  const outputData = {
    matchedIndex,
    matchedLabel,
    matchedPath: matchedLabel || '默认',
  };

  const matchedPathDisplay = matchedLabel ? `[${matchedLabel}]` : '无';
  const message = logger.buildSuccessMessage(
    '执行成功',
    `匹配: ${matchedPathDisplay}`,
  );

  const logInputData = collectReferencedData(
    switchRules as SwitchRuleItem[],
    context.outputCache,
    context.nodeIdToTextMap,
  );

  if (allErrors.length > 0) {
    logger.logWarning(`执行过程中有 ${allErrors.length} 个错误`);
  }

  await logger.logSuccess(outputData, message, {
    config: {
      rulesCount: switchRules.length,
    },
    matchedIndex,
    matchedLabel,
    errors: allErrors.length > 0 ? allErrors : undefined,
    inputData: logInputData,
  });

  return {
    success: true,
    outputData,
    logs: logger.getLogs(),
    inputData: logInputData,
  };
};

nodeRegistry.register({
  type: 'switch-node',
  executor: executeSwitchNode,
  description: '开关节点执行器：支持多分支规则匹配，返回匹配的分支索引',
});
