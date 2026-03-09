import type {
  NodeExecutor,
  NodeExecutionContext,
  NodeExecutionResult,
  NodeExecutionLog,
  NodeExecutionLogDetails,
} from '../node-executor.interface';
import { nodeRegistry } from '../node-executor.registry';
import { toTimestamp17 } from '../../../../common/utils/timestamp.util';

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
    if (
      sourceValue &&
      typeof sourceValue === 'object' &&
      !Array.isArray(sourceValue)
    ) {
      if ('payload' in sourceValue) {
        sourceValue = sourceValue.payload;
      } else if ('data' in sourceValue) {
        sourceValue = sourceValue.data;
      } else if ('value' in sourceValue) {
        sourceValue = sourceValue.value;
      }
    }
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

export const executeSwitchNode: NodeExecutor = async (
  context: NodeExecutionContext,
): Promise<NodeExecutionResult> => {
  const logs: NodeExecutionLog[] = [];
  const { switchRules = [], switchRulesLogic = 'OR' } = context.properties;
  const startTime = Date.now();

  if (!switchRules || switchRules.length === 0) {
    const nodeText = context.nodeText || context.nodeId;
    const duration = Date.now() - startTime;
    const message = `开关节点 ${nodeText}: 无规则配置`;
    logs.push({ level: 'warning', message, timestamp: new Date() });

    const details: NodeExecutionLogDetails = {
      nodeId: context.nodeId,
      nodeType: context.nodeType,
      executionStatus: 'completed',
      startTime: toTimestamp17(new Date(startTime)),
      duration,
      inputData: context.inputData,
      outputData: {
        matchedIndex: -1,
        matchedLabel: '默认',
        payload: context.inputData,
      },
      traceId: context.traceId,
    };

    if (context.logExecution) {
      await context.logExecution('warning', message, details, duration);
    }

    return {
      success: true,
      outputData: {
        matchedIndex: -1,
        matchedLabel: '默认',
        payload: context.inputData,
      },
      logs,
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
        logs.push({
          level: 'warning',
          message: `规则 ${i + 1} (${ruleItem.label}): ${evalResult.error}`,
          timestamp: new Date(),
        });
      }
      ruleResults.push({
        index: i,
        result: evalResult.result,
        label: ruleItem.label,
      });
      logs.push({
        level: 'debug',
        message: `规则 ${i + 1} (${ruleItem.label}): ${evalResult.result ? '匹配' : '未匹配'}`,
        timestamp: new Date(),
      });
    } else if (isSwitchConditionGroup(ruleItem)) {
      const groupResult = evaluateConditionGroup(
        ruleItem,
        context.outputCache,
        context.inputData,
      );
      allErrors.push(...groupResult.errors);
      groupResult.errors.forEach((err) => {
        logs.push({
          level: 'warning',
          message: `条件组 ${i + 1}: ${err}`,
          timestamp: new Date(),
        });
      });
      const groupLabel = ruleItem.label || ruleItem.id;
      ruleResults.push({
        index: i,
        result: groupResult.result,
        label: groupLabel,
      });
      logs.push({
        level: 'debug',
        message: `条件组 ${i + 1}: ${groupResult.result ? '匹配' : '未匹配'}`,
        timestamp: new Date(),
      });
    }
  }

  let matchedIndex: number = -1;
  let matchedLabel: string = '默认';

  if (switchRulesLogic === 'AND') {
    const allMatched = ruleResults.every((r) => r.result);
    if (allMatched && ruleResults.length > 0) {
      matchedIndex = ruleResults[0].index;
      matchedLabel = ruleResults[0].label;
      logs.push({
        level: 'debug',
        message: 'AND 逻辑: 所有规则都匹配，输出到第一个规则端口',
        timestamp: new Date(),
      });
    } else {
      logs.push({
        level: 'debug',
        message: 'AND 逻辑: 不是所有规则都匹配，使用默认输出',
        timestamp: new Date(),
      });
    }
  } else {
    const firstMatched = ruleResults.find((r) => r.result);
    if (firstMatched) {
      matchedIndex = firstMatched.index;
      matchedLabel = firstMatched.label;
      logs.push({
        level: 'debug',
        message: 'OR 逻辑: 找到匹配规则，输出到对应端口',
        timestamp: new Date(),
      });
    } else {
      logs.push({
        level: 'debug',
        message: 'OR 逻辑: 无匹配规则，使用默认输出',
        timestamp: new Date(),
      });
    }
  }

  const nodeText = context.nodeText || context.nodeId;
  const duration = Date.now() - startTime;

  const outputData = {
    matchedIndex,
    matchedLabel,
    matchedPath: matchedLabel || '默认',
    payload: context.inputData,
  };

  const matchedPathDisplay = matchedLabel ? `[${matchedLabel}]` : '无';
  const message = `开关节点 ${nodeText}: 执行成功 | 逻辑: ${switchRulesLogic} | 匹配: ${matchedPathDisplay}`;
  const details: NodeExecutionLogDetails = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus: 'completed',
    startTime: toTimestamp17(new Date(startTime)),
    duration,
    inputData: context.inputData,
    outputData,
    traceId: context.traceId,
    config: {
      rulesCount: switchRules.length,
      switchRulesLogic,
    },
    matchedIndex,
    matchedLabel,
    errors: allErrors.length > 0 ? allErrors : undefined,
  };

  logs.push({
    level: 'info',
    message,
    timestamp: new Date(),
  });

  if (context.logExecution) {
    await context.logExecution('info', message, details, duration);
  }

  if (allErrors.length > 0) {
    logs.push({
      level: 'warning',
      message: `执行过程中有 ${allErrors.length} 个错误`,
      timestamp: new Date(),
    });
  }

  return {
    success: true,
    outputData,
    logs,
  };
};

nodeRegistry.register({
  type: 'switch-node',
  executor: executeSwitchNode,
  description: '开关节点执行器：支持多分支规则匹配，返回匹配的分支索引',
});
