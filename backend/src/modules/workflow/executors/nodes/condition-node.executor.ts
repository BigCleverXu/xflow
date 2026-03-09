import type {
  NodeExecutor,
  NodeExecutionContext,
  NodeExecutionResult,
  NodeExecutionLog,
  NodeExecutionLogDetails,
} from '../node-executor.interface';
import { nodeRegistry } from '../node-executor.registry';
import { toTimestamp17 } from '../../../../common/utils/timestamp.util';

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
): { result: boolean; error?: string } => {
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
  return { result };
};

export const executeConditionNode: NodeExecutor = async (
  context: NodeExecutionContext,
): Promise<NodeExecutionResult> => {
  const logs: NodeExecutionLog[] = [];
  const { conditionRules, condition = 'msg.payload' } = context.properties;
  const startTime = Date.now();

  let result: boolean;
  let conditionDescription: string = condition;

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
          logs.push({ level: 'warning', message: evalResult.error });
        }

        const ruleResult = evalResult.result;
        const logicRelation = rule.logicRelation;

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

      logs.push({
        level: 'debug',
        message: `条件规则左结合评估: ${evaluationSteps} => 最终结果=${result}`,
      });
    } else {
      const errorMessage = '条件判断节点需要配置 conditionRules';
      logs.push({ level: 'error', message: errorMessage });

      const duration = Date.now() - startTime;
      const nodeText = context.nodeText || context.nodeId;
      const message = `条件判断节点 ${nodeText}: 执行错误 | 条件: "${conditionDescription || condition}" | 错误: ${errorMessage}`;
      const details: NodeExecutionLogDetails = {
        nodeId: context.nodeId,
        nodeType: context.nodeType,
        executionStatus: 'error',
        startTime: toTimestamp17(new Date(startTime)),
        duration,
        inputData: context.inputData,
        outputData: {
          condition: conditionDescription || condition,
          result: false,
          outputPort: 'false',
          payload: context.inputData,
        },
        traceId: context.traceId,
        error: errorMessage,
      };

      if (context.logExecution) {
        await context.logExecution('error', message, details, duration);
      }

      return {
        success: false,
        outputData: {
          condition: conditionDescription || condition,
          result: false,
          outputPort: 'false',
          payload: context.inputData,
        },
        error: errorMessage,
        logs,
      };
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const duration = Date.now() - startTime;
    const nodeText = context.nodeText || context.nodeId;

    const message = `条件判断节点 ${nodeText}: 执行错误 | 条件: "${conditionDescription || condition}" | 错误: ${errorMessage}`;
    const details: NodeExecutionLogDetails = {
      nodeId: context.nodeId,
      nodeType: context.nodeType,
      executionStatus: 'error',
      startTime: toTimestamp17(new Date(startTime)),
      duration,
      inputData: context.inputData,
      outputData: {
        condition: conditionDescription || condition,
        result: false,
        outputPort: 'false',
        payload: context.inputData,
      },
      traceId: context.traceId,
      error: errorMessage,
    };

    logs.push({ level: 'error', message });

    if (context.logExecution) {
      await context.logExecution('error', message, details, duration);
    }

    return {
      success: false,
      outputData: {
        condition: conditionDescription || condition,
        result: false,
        outputPort: 'false',
        payload: context.inputData,
      },
      error: errorMessage,
      logs,
    };
  }

  const duration = Date.now() - startTime;
  const outputPort = result ? 'true' : 'false';
  const portMessage = result ? '输出到 true 端口' : '输出到 false 端口';
  const nodeText = context.nodeText || context.nodeId;

  const message = `条件判断节点 ${nodeText}: 执行成功 | ${portMessage}`;
  const details: NodeExecutionLogDetails = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus: 'completed',
    startTime: toTimestamp17(new Date(startTime)),
    duration,
    inputData: context.inputData,
    outputData: {
      condition: conditionDescription || condition,
      result,
      outputPort,
      payload: context.inputData,
    },
    traceId: context.traceId,
    result,
    outputPort,
  };

  logs.push({ level: 'info', message });

  if (context.logExecution) {
    await context.logExecution('info', message, details, duration);
  }

  return {
    success: true,
    outputData: {
      condition: conditionDescription || condition,
      result,
      outputPort,
      payload: context.inputData,
    },
    logs,
  };
};

nodeRegistry.register({
  type: 'condition-node',
  executor: executeConditionNode,
  description: '条件判断节点执行器：支持多规则条件判断，返回布尔结果',
});
