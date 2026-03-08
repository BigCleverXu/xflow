import { executeSwitchNode } from './switch-node.executor';
import type { NodeExecutionContext } from '../node-executor.interface';

describe('executeSwitchNode', () => {
  const createMockContext = (
    properties: Record<string, any> = {},
    inputData: any = {},
    outputCache: Map<string, any> = new Map(),
  ): NodeExecutionContext => ({
    nodeId: 'test-switch-node',
    nodeType: 'switch-node',
    nodeText: '测试开关节点',
    properties,
    inputData,
    outputCache,
  });

  describe('无规则配置', () => {
    it('当没有 switchRules 时应返回默认结果', async () => {
      const context = createMockContext({}, { test: 'data' });

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(-1);
      expect(result.outputData.matchedLabel).toBe('默认');
      expect(result.outputData.payload).toEqual({ test: 'data' });
    });

    it('当 switchRules 为空数组时应返回默认结果', async () => {
      const context = createMockContext({ switchRules: [] }, { value: 123 });

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(-1);
      expect(result.outputData.matchedLabel).toBe('默认');
      expect(result.outputData.payload).toEqual({ value: 123 });
    });

    it('无规则时应记录警告日志', async () => {
      const context = createMockContext({});

      const result = await executeSwitchNode(context);

      expect(
        result.logs.some(
          (log) =>
            log.level === 'warning' && log.message.includes('无规则配置'),
        ),
      ).toBe(true);
    });
  });

  describe('单规则匹配', () => {
    it('单个规则匹配成功时应返回匹配结果', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '规则1',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 100,
            },
          ],
          switchRulesLogic: 'OR',
        },
        100,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
      expect(result.outputData.matchedLabel).toBe('规则1');
    });

    it('单个规则不匹配时应返回默认结果', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '规则1',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 100,
            },
          ],
          switchRulesLogic: 'OR',
        },
        200,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(-1);
      expect(result.outputData.matchedLabel).toBe('默认');
    });
  });

  describe('多规则 OR 逻辑', () => {
    it('OR 逻辑下第一个规则匹配时返回第一个规则', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '规则A',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 100,
            },
            {
              id: 'rule-2',
              label: '规则B',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 200,
            },
          ],
          switchRulesLogic: 'OR',
        },
        100,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
      expect(result.outputData.matchedLabel).toBe('规则A');
    });

    it('OR 逻辑下第二个规则匹配时返回第二个规则', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '规则A',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 100,
            },
            {
              id: 'rule-2',
              label: '规则B',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 200,
            },
          ],
          switchRulesLogic: 'OR',
        },
        200,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(1);
      expect(result.outputData.matchedLabel).toBe('规则B');
    });

    it('OR 逻辑下所有规则都不匹配时返回默认', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '规则A',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 100,
            },
            {
              id: 'rule-2',
              label: '规则B',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 200,
            },
          ],
          switchRulesLogic: 'OR',
        },
        300,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(-1);
      expect(result.outputData.matchedLabel).toBe('默认');
    });

    it('OR 逻辑下多个规则匹配时返回第一个匹配的规则', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '规则A',
              operator: '>',
              targetType: 'fixed',
              fixedValue: 50,
            },
            {
              id: 'rule-2',
              label: '规则B',
              operator: '>',
              targetType: 'fixed',
              fixedValue: 80,
            },
          ],
          switchRulesLogic: 'OR',
        },
        100,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
      expect(result.outputData.matchedLabel).toBe('规则A');
    });
  });

  describe('多规则 AND 逻辑', () => {
    it('AND 逻辑下所有规则匹配时返回第一个规则', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '规则A',
              operator: '>',
              targetType: 'fixed',
              fixedValue: 50,
            },
            {
              id: 'rule-2',
              label: '规则B',
              operator: '<',
              targetType: 'fixed',
              fixedValue: 150,
            },
          ],
          switchRulesLogic: 'AND',
        },
        100,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
      expect(result.outputData.matchedLabel).toBe('规则A');
    });

    it('AND 逻辑下部分规则不匹配时返回默认', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '规则A',
              operator: '>',
              targetType: 'fixed',
              fixedValue: 50,
            },
            {
              id: 'rule-2',
              label: '规则B',
              operator: '<',
              targetType: 'fixed',
              fixedValue: 80,
            },
          ],
          switchRulesLogic: 'AND',
        },
        100,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(-1);
      expect(result.outputData.matchedLabel).toBe('默认');
    });

    it('AND 逻辑下所有规则都不匹配时返回默认', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '规则A',
              operator: '>',
              targetType: 'fixed',
              fixedValue: 200,
            },
            {
              id: 'rule-2',
              label: '规则B',
              operator: '<',
              targetType: 'fixed',
              fixedValue: 50,
            },
          ],
          switchRulesLogic: 'AND',
        },
        100,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(-1);
      expect(result.outputData.matchedLabel).toBe('默认');
    });
  });

  describe('条件组（SwitchConditionGroup）', () => {
    it('条件组 OR 逻辑下任一规则匹配即成功', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'group-1',
              label: '条件组A',
              logic: 'OR',
              rules: [
                {
                  id: 'rule-1',
                  label: '规则1',
                  operator: '==',
                  targetType: 'fixed',
                  fixedValue: 100,
                },
                {
                  id: 'rule-2',
                  label: '规则2',
                  operator: '==',
                  targetType: 'fixed',
                  fixedValue: 200,
                },
              ],
            },
          ],
          switchRulesLogic: 'OR',
        },
        200,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
      expect(result.outputData.matchedLabel).toBe('条件组A');
    });

    it('条件组 AND 逻辑下所有规则匹配才成功', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'group-1',
              label: '条件组A',
              logic: 'AND',
              rules: [
                {
                  id: 'rule-1',
                  label: '规则1',
                  operator: '>',
                  targetType: 'fixed',
                  fixedValue: 50,
                },
                {
                  id: 'rule-2',
                  label: '规则2',
                  operator: '<',
                  targetType: 'fixed',
                  fixedValue: 150,
                },
              ],
            },
          ],
          switchRulesLogic: 'OR',
        },
        100,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
      expect(result.outputData.matchedLabel).toBe('条件组A');
    });

    it('条件组 AND 逻辑下部分规则不匹配则失败', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'group-1',
              label: '条件组A',
              logic: 'AND',
              rules: [
                {
                  id: 'rule-1',
                  label: '规则1',
                  operator: '>',
                  targetType: 'fixed',
                  fixedValue: 50,
                },
                {
                  id: 'rule-2',
                  label: '规则2',
                  operator: '<',
                  targetType: 'fixed',
                  fixedValue: 80,
                },
              ],
            },
          ],
          switchRulesLogic: 'OR',
        },
        100,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(-1);
      expect(result.outputData.matchedLabel).toBe('默认');
    });

    it('条件组无 label 时使用 id 作为 label', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'group-123',
              logic: 'OR',
              rules: [
                {
                  id: 'rule-1',
                  label: '规则1',
                  operator: '==',
                  targetType: 'fixed',
                  fixedValue: 100,
                },
              ],
            },
          ],
          switchRulesLogic: 'OR',
        },
        100,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedLabel).toBe('group-123');
    });

    it('嵌套条件组与普通规则混合', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '普通规则',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 999,
            },
            {
              id: 'group-1',
              label: '条件组',
              logic: 'OR',
              rules: [
                {
                  id: 'rule-2',
                  label: '规则2',
                  operator: '==',
                  targetType: 'fixed',
                  fixedValue: 100,
                },
              ],
            },
          ],
          switchRulesLogic: 'OR',
        },
        100,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(1);
      expect(result.outputData.matchedLabel).toBe('条件组');
    });
  });

  describe('各种比较操作符', () => {
    it('操作符 == 应正确比较相等', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '相等比较',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 'hello',
            },
          ],
        },
        'hello',
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('操作符 != 应正确比较不等', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '不等比较',
              operator: '!=',
              targetType: 'fixed',
              fixedValue: 'hello',
            },
          ],
        },
        'world',
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('操作符 > 应正确比较大于', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '大于比较',
              operator: '>',
              targetType: 'fixed',
              fixedValue: 100,
            },
          ],
        },
        150,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('操作符 < 应正确比较小于', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '小于比较',
              operator: '<',
              targetType: 'fixed',
              fixedValue: 100,
            },
          ],
        },
        50,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('操作符 >= 应正确比较大于等于', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '大于等于比较',
              operator: '>=',
              targetType: 'fixed',
              fixedValue: 100,
            },
          ],
        },
        100,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('操作符 <= 应正确比较小于等于', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '小于等于比较',
              operator: '<=',
              targetType: 'fixed',
              fixedValue: 100,
            },
          ],
        },
        100,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('操作符 包含 应正确检查字符串包含', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '包含检查',
              operator: '包含',
              targetType: 'fixed',
              fixedValue: 'world',
            },
          ],
        },
        'hello world',
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('操作符 包含 应正确检查数组包含', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '数组包含检查',
              operator: '包含',
              targetType: 'fixed',
              fixedValue: 'apple',
            },
          ],
        },
        ['apple', 'banana', 'orange'],
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('操作符 不包含 应正确检查字符串不包含', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '不包含检查',
              operator: '不包含',
              targetType: 'fixed',
              fixedValue: 'xyz',
            },
          ],
        },
        'hello world',
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('操作符 is_empty 应正确检查空值', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '空值检查',
              operator: 'is_empty',
              targetType: 'fixed',
            },
          ],
        },
        null,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('操作符 is_empty 应正确检查空字符串', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '空字符串检查',
              operator: 'is_empty',
              targetType: 'fixed',
            },
          ],
        },
        '',
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('操作符 is_empty 应正确检查空数组', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '空数组检查',
              operator: 'is_empty',
              targetType: 'fixed',
            },
          ],
        },
        [],
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('操作符 is_not_empty 应正确检查非空值', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '非空检查',
              operator: 'is_not_empty',
              targetType: 'fixed',
            },
          ],
        },
        'hello',
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('操作符 is_not_empty 对 null 应返回 false', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '非空检查',
              operator: 'is_not_empty',
              targetType: 'fixed',
            },
          ],
        },
        null,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(-1);
    });
  });

  describe('从节点输出获取值', () => {
    it('应能从 sourceNodeId 获取节点输出进行比较', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('node-1', { value: 100 });

      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '节点输出比较',
              sourceNodeId: 'node-1',
              sourceFieldPath: 'value',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 100,
            },
          ],
        },
        {},
        outputCache,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('应能从嵌套字段路径获取值', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('node-1', { data: { nested: { value: 'hello' } } });

      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '嵌套字段比较',
              sourceNodeId: 'node-1',
              sourceFieldPath: 'data.nested.value',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 'hello',
            },
          ],
        },
        {},
        outputCache,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('应能从 targetNodeId 获取目标值进行比较', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('source-node', { value: 100 });
      outputCache.set('target-node', { value: 100 });

      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '节点间比较',
              sourceNodeId: 'source-node',
              sourceFieldPath: 'value',
              operator: '==',
              targetType: 'node',
              targetNodeId: 'target-node',
              targetFieldPath: 'value',
            },
          ],
        },
        {},
        outputCache,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });
  });

  describe('从输入数据获取值', () => {
    it('应能从 inputData 的 payload 字段获取值', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '输入数据比较',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 100,
            },
          ],
        },
        { payload: 100 },
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('应能从 inputData 的 data 字段获取值', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '输入数据比较',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 'test',
            },
          ],
        },
        { data: 'test' },
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('应能从 inputData 的 value 字段获取值', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '输入数据比较',
              operator: '==',
              targetType: 'fixed',
              fixedValue: true,
            },
          ],
        },
        { value: true },
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('当 inputData 是原始值时应直接使用', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '原始值比较',
              operator: '>',
              targetType: 'fixed',
              fixedValue: 50,
            },
          ],
        },
        100,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });
  });

  describe('固定值比较', () => {
    it('应正确比较字符串固定值', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '字符串比较',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 'test-string',
            },
          ],
        },
        'test-string',
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('应正确比较布尔固定值', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '布尔比较',
              operator: '==',
              targetType: 'fixed',
              fixedValue: true,
            },
          ],
        },
        true,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('应正确比较数字固定值', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '数字比较',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 42.5,
            },
          ],
        },
        42.5,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('应自动转换固定值类型以匹配源值类型', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '类型转换比较',
              operator: '==',
              targetType: 'fixed',
              fixedValue: '100',
            },
          ],
        },
        100,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });
  });

  describe('错误处理', () => {
    it('当 sourceNodeId 对应的节点输出不存在时应记录错误', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '错误规则',
              sourceNodeId: 'non-existent-node',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 100,
            },
          ],
        },
        {},
        new Map(),
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(
        result.logs.some(
          (log) =>
            log.level === 'warning' && log.message.includes('无法获取节点'),
        ),
      ).toBe(true);
    });

    it('当 targetNodeId 对应的节点输出不存在时应记录错误', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('source-node', { value: 100 });

      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '错误规则',
              sourceNodeId: 'source-node',
              sourceFieldPath: 'value',
              operator: '==',
              targetType: 'node',
              targetNodeId: 'non-existent-target',
            },
          ],
        },
        {},
        outputCache,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(
        result.logs.some(
          (log) =>
            log.level === 'warning' && log.message.includes('无法获取节点'),
        ),
      ).toBe(true);
    });

    it('条件组中的错误应被正确收集', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'group-1',
              label: '条件组',
              logic: 'OR',
              rules: [
                {
                  id: 'rule-1',
                  label: '规则1',
                  sourceNodeId: 'non-existent',
                  operator: '==',
                  targetType: 'fixed',
                  fixedValue: 100,
                },
                {
                  id: 'rule-2',
                  label: '规则2',
                  sourceNodeId: 'also-non-existent',
                  operator: '==',
                  targetType: 'fixed',
                  fixedValue: 200,
                },
              ],
            },
          ],
        },
        {},
        new Map(),
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      const warningLogs = result.logs.filter((log) => log.level === 'warning');
      expect(warningLogs.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('输出数据结构验证', () => {
    it('输出数据应包含 matchedIndex', async () => {
      const context = createMockContext({});

      const result = await executeSwitchNode(context);

      expect(result.outputData).toHaveProperty('matchedIndex');
    });

    it('输出数据应包含 matchedLabel', async () => {
      const context = createMockContext({});

      const result = await executeSwitchNode(context);

      expect(result.outputData).toHaveProperty('matchedLabel');
    });

    it('输出数据应包含 matchedPath', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '规则1',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 100,
            },
          ],
        },
        100,
      );

      const result = await executeSwitchNode(context);

      expect(result.outputData).toHaveProperty('matchedPath');
    });

    it('输出数据应包含 payload', async () => {
      const inputData = { key: 'value', count: 123 };
      const context = createMockContext({}, inputData);

      const result = await executeSwitchNode(context);

      expect(result.outputData).toHaveProperty('payload');
      expect(result.outputData.payload).toEqual(inputData);
    });

    it('matchedPath 应与 matchedLabel 一致', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '测试规则',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 100,
            },
          ],
        },
        100,
      );

      const result = await executeSwitchNode(context);

      expect(result.outputData.matchedPath).toBe(
        result.outputData.matchedLabel,
      );
    });

    it('默认输出时 matchedLabel 应为 "默认"', async () => {
      const context = createMockContext({});

      const result = await executeSwitchNode(context);

      expect(result.outputData.matchedLabel).toBe('默认');
    });
  });

  describe('日志记录', () => {
    it('应记录节点文本', async () => {
      const context = createMockContext({});
      context.nodeText = '自定义开关节点';

      const result = await executeSwitchNode(context);

      expect(
        result.logs.some((log) => log.message.includes('自定义开关节点')),
      ).toBe(true);
    });

    it('应记录匹配结果', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '规则A',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 100,
            },
          ],
        },
        100,
      );

      const result = await executeSwitchNode(context);

      expect(result.logs.some((log) => log.message.includes('匹配'))).toBe(
        true,
      );
    });

    it('应记录使用的逻辑类型', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '规则A',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 100,
            },
          ],
          switchRulesLogic: 'AND',
        },
        100,
      );

      const result = await executeSwitchNode(context);

      expect(result.logs.some((log) => log.message.includes('AND'))).toBe(true);
    });

    it('应记录每个规则的评估结果', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '规则A',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 100,
            },
            {
              id: 'rule-2',
              label: '规则B',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 200,
            },
          ],
        },
        100,
      );

      const result = await executeSwitchNode(context);

      expect(
        result.logs.some(
          (log) =>
            log.message.includes('规则A') && log.message.includes('匹配'),
        ),
      ).toBe(true);
      expect(
        result.logs.some(
          (log) =>
            log.message.includes('规则B') && log.message.includes('未匹配'),
        ),
      ).toBe(true);
    });
  });

  describe('边界情况', () => {
    it('应正确处理 undefined 输入数据', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '空值检查',
              operator: 'is_empty',
              targetType: 'fixed',
            },
          ],
        },
        undefined,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(-1);
    });

    it('应正确处理 null 输入数据', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '空值检查',
              operator: 'is_empty',
              targetType: 'fixed',
            },
          ],
        },
        null,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('应正确处理嵌套路径不存在的情况', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('node-1', { value: 100 });

      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '嵌套路径检查',
              sourceNodeId: 'node-1',
              sourceFieldPath: 'non.existent.path',
              operator: 'is_empty',
              targetType: 'fixed',
            },
          ],
        },
        {},
        outputCache,
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('应正确处理数字字符串比较', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'rule-1',
              label: '数字字符串比较',
              operator: '>',
              targetType: 'fixed',
              fixedValue: '50',
            },
          ],
        },
        '100',
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(0);
    });

    it('应正确处理空条件组', async () => {
      const context = createMockContext(
        {
          switchRules: [
            {
              id: 'group-1',
              label: '空条件组',
              logic: 'OR',
              rules: [],
            },
          ],
        },
        {},
      );

      const result = await executeSwitchNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.matchedIndex).toBe(-1);
    });
  });
});
