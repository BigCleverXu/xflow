import type {
  NodeExecutor,
  NodeExecutionContext,
  NodeExecutionResult,
} from '@/modules/workflow/executors/node-executor.interface';
import { nodeRegistry } from '@/modules/workflow/executors/node-executor.registry';
import { createNodeLogger } from '@/modules/workflow/executors/utils/node-execution-logger';

type ConditionOperator =
  | '>'
  | '<'
  | '=='
  | '!='
  | '>='
  | '<='
  | '包含'
  | '不包含'
  | 'is_empty'
  | 'is_not_empty';

type TargetType = 'node' | 'fixed';

type LogicRelation = 'AND' | 'OR';

interface ConditionRule {
  id: string;
  sourceNodeId?: string;
  sourceFieldPath?: string;
  sourceDataType?: string;
  operator: ConditionOperator;
  targetType: TargetType;
  targetNodeId?: string;
  targetFieldPath?: string;
  fixedValue?: any;
  logicRelation?: LogicRelation;
}

const getNestedValue = (obj: any, path: string): any => {
  if (!path) return obj;
  const keys = path.split('.');
  let result = obj;
  for (const key of keys) {
    if (result === null || result === undefined) return undefined;
    result = result[key];
  }
  return result;
};

const convertToType = (
  value: any,
  targetType: 'boolean' | 'number' | 'string',
): any => {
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
};

const compareValues = (
  sourceValue: any,
  targetValue: any,
  operator: ConditionOperator,
): boolean => {
  const sourceNum = Number(sourceValue);
  const targetNum = Number(targetValue);

  switch (operator) {
    case '>':
      return sourceNum > targetNum;
    case '<':
      return sourceNum < targetNum;
    case '==':
      return sourceValue === targetValue;
    case '!=':
      return sourceValue !== targetValue;
    case '>=':
      return sourceNum >= targetNum;
    case '<=':
      return sourceNum <= targetNum;
    case '包含':
      if (typeof sourceValue === 'string' && typeof targetValue === 'string') {
        return sourceValue.includes(targetValue);
      }
      if (Array.isArray(sourceValue)) {
        return sourceValue.includes(targetValue);
      }
      return false;
    case '不包含':
      if (typeof sourceValue === 'string' && typeof targetValue === 'string') {
        return !sourceValue.includes(targetValue);
      }
      if (Array.isArray(sourceValue)) {
        return !sourceValue.includes(targetValue);
      }
      return true;
    case 'is_empty':
      if (sourceValue === null || sourceValue === undefined) {
        return true;
      }
      if (typeof sourceValue === 'string' && sourceValue === '') {
        return true;
      }
      if (Array.isArray(sourceValue) && sourceValue.length === 0) {
        return true;
      }
      return false;
    case 'is_not_empty':
      if (sourceValue === null || sourceValue === undefined) {
        return false;
      }
      if (typeof sourceValue === 'string' && sourceValue === '') {
        return false;
      }
      if (Array.isArray(sourceValue) && sourceValue.length === 0) {
        return false;
      }
      return true;
    default:
      return false;
  }
};

const evaluateConditionRule = (
  rule: ConditionRule,
  outputCache: Map<string, any>,
  inputData: any,
): {
  result: boolean;
  sourceValue?: any;
  targetValue?: any;
  error?: string;
} => {
  let sourceValue: any;
  let targetValue: any;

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

  const result = compareValues(sourceValue, targetValue, rule.operator);
  return { result, sourceValue, targetValue };
};

export const executeConditionNode: NodeExecutor = async (
  context: NodeExecutionContext,
): Promise<NodeExecutionResult> => {
  const logger = createNodeLogger(context);
  const { conditionRules } = context.properties;

  let result: boolean;
  let conditionDescription: string = '';
  const logInputData: Record<string, any> = {};

  try {
    if (
      conditionRules &&
      Array.isArray(conditionRules) &&
      conditionRules.length > 0
    ) {
      conditionDescription = `${conditionRules.length} 条规则`;

      const ruleResults: Array<{
        ruleIndex: number;
        ruleId: string;
        logicRelation?: LogicRelation;
        ruleResult: boolean;
        accumulatedResult: boolean;
        error?: string;
      }> = [];

      let accumulatedResult: boolean | null = null;

      for (let i = 0; i < conditionRules.length; i++) {
        const rule = conditionRules[i] as ConditionRule;
        const evalResult = evaluateConditionRule(
          rule,
          context.outputCache,
          context.inputData,
        );

        if (evalResult.error) {
          logger.logWarning(evalResult.error);
        }

        const ruleResult = evalResult.result;
        const logicRelation = rule.logicRelation;

        if (rule.sourceNodeId) {
          const sourceNodeText =
            context.nodeIdToTextMap?.[rule.sourceNodeId] || rule.sourceNodeId;
          const sourceKey = rule.sourceFieldPath
            ? `${sourceNodeText}.${rule.sourceFieldPath}`
            : sourceNodeText;
          logInputData[sourceKey] = evalResult.sourceValue;
        }

        if (rule.targetType === 'node' && rule.targetNodeId) {
          const targetNodeText =
            context.nodeIdToTextMap?.[rule.targetNodeId] || rule.targetNodeId;
          const targetKey = rule.targetFieldPath
            ? `${targetNodeText}.${rule.targetFieldPath}`
            : targetNodeText;
          logInputData[targetKey] = evalResult.targetValue;
        }

        if (i === 0 || accumulatedResult === null) {
          accumulatedResult = ruleResult;
        } else {
          if (logicRelation === 'OR') {
            accumulatedResult = accumulatedResult || ruleResult;
          } else {
            accumulatedResult = accumulatedResult && ruleResult;
          }
        }

        ruleResults.push({
          ruleIndex: i + 1,
          ruleId: rule.id,
          logicRelation: logicRelation,
          ruleResult: ruleResult,
          accumulatedResult: accumulatedResult,
        });
      }

      result = accumulatedResult ?? false;

      const evaluationSteps = ruleResults
        .map((r) => {
          const logicPrefix =
            r.ruleIndex === 1 ? '' : `${r.logicRelation || 'AND'} `;
          return `[规则${r.ruleIndex}: ${logicPrefix}结果=${r.ruleResult}, 累积=${r.accumulatedResult}]`;
        })
        .join(' ');

      logger.logDebug(
        `条件规则左结合评估: ${evaluationSteps} => 最终结果=${result}`,
      );
    } else {
      const errorMessage = '条件判断节点需要配置 conditionRules';
      const outputData = {
        condition: conditionDescription,
        result: false,
        outputPort: 'false',
      };

      await logger.logFailure(errorMessage, outputData, {
        condition: conditionDescription,
        result: false,
        outputPort: 'false',
        inputData: logInputData,
      });

      return {
        success: false,
        outputData,
        error: errorMessage,
        logs: logger.getLogs(),
        inputData: logInputData,
      };
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const outputData = {
      condition: conditionDescription,
      result: false,
      outputPort: 'false',
    };

    await logger.logFailure(errorMessage, outputData, {
      condition: conditionDescription,
      result: false,
      outputPort: 'false',
      inputData: logInputData,
    });

    return {
      success: false,
      outputData,
      error: errorMessage,
      logs: logger.getLogs(),
      inputData: logInputData,
    };
  }

  const outputPort = result ? 'true' : 'false';
  const portMessage = result ? '输出到 true 端口' : '输出到 false 端口';
  const outputData = {
    condition: conditionDescription,
    result,
    outputPort,
  };

  const message = logger.buildSuccessMessage('执行成功', portMessage);
  await logger.logSuccess(outputData, message, {
    result,
    outputPort,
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
  type: 'condition-node',
  executor: executeConditionNode,
  description: '条件判断节点执行器：支持多规则条件判断，返回布尔结果',
});
