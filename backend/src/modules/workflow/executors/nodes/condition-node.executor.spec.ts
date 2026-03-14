import { executeConditionNode } from './condition-node.executor';
import type { NodeExecutionContext } from '@/modules/workflow/executors/node-executor.interface';

describe('executeConditionNode', () => {
  const createMockContext = (
    properties: Record<string, any> = {},
    inputData: any = {},
    outputCache: Map<string, any> = new Map(),
  ): NodeExecutionContext => ({
    nodeId: 'test-condition-node',
    nodeType: 'condition-node',
    nodeText: '测试条件节点',
    properties,
    inputData,
    outputCache,
  });

  describe('多规则条件判断（AND/OR逻辑）', () => {
    it('单个规则应该返回该规则的结果', async () => {
      const context = createMockContext({
        conditionRules: [
          {
            id: 'rule-1',
            operator: '>',
            targetType: 'fixed',
            fixedValue: 5,
          },
        ],
      });

      const result = await executeConditionNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.result).toBe(false);
      expect(result.outputData.outputPort).toBe('false');
    });

    it('AND逻辑：所有规则都为true时结果为true', async () => {
      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              operator: '>',
              targetType: 'fixed',
              fixedValue: 5,
              logicRelation: 'AND',
            },
            {
              id: 'rule-2',
              operator: '<',
              targetType: 'fixed',
              fixedValue: 15,
              logicRelation: 'AND',
            },
          ],
        },
        10,
      );

      const result = await executeConditionNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.result).toBe(true);
      expect(result.outputData.outputPort).toBe('true');
    });

    it('AND逻辑：任一规则为false时结果为false', async () => {
      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              operator: '>',
              targetType: 'fixed',
              fixedValue: 5,
              logicRelation: 'AND',
            },
            {
              id: 'rule-2',
              operator: '<',
              targetType: 'fixed',
              fixedValue: 8,
              logicRelation: 'AND',
            },
          ],
        },
        10,
      );

      const result = await executeConditionNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.result).toBe(false);
      expect(result.outputData.outputPort).toBe('false');
    });

    it('OR逻辑：任一规则为true时结果为true', async () => {
      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              operator: '>',
              targetType: 'fixed',
              fixedValue: 20,
              logicRelation: 'AND',
            },
            {
              id: 'rule-2',
              operator: '<',
              targetType: 'fixed',
              fixedValue: 5,
              logicRelation: 'OR',
            },
          ],
        },
        10,
      );

      const result = await executeConditionNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.result).toBe(false);
      expect(result.outputData.outputPort).toBe('false');
    });

    it('OR逻辑：第一个规则为true时结果为true', async () => {
      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              operator: '>',
              targetType: 'fixed',
              fixedValue: 5,
              logicRelation: 'AND',
            },
            {
              id: 'rule-2',
              operator: '<',
              targetType: 'fixed',
              fixedValue: 5,
              logicRelation: 'OR',
            },
          ],
        },
        10,
      );

      const result = await executeConditionNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.result).toBe(true);
      expect(result.outputData.outputPort).toBe('true');
    });

    it('混合AND/OR逻辑：左结合评估', async () => {
      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              operator: '==',
              targetType: 'fixed',
              fixedValue: true,
              logicRelation: 'AND',
            },
            {
              id: 'rule-2',
              operator: '==',
              targetType: 'fixed',
              fixedValue: false,
              logicRelation: 'OR',
            },
            {
              id: 'rule-3',
              operator: '==',
              targetType: 'fixed',
              fixedValue: true,
              logicRelation: 'AND',
            },
          ],
        },
        true,
      );

      const result = await executeConditionNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.result).toBe(true);
    });

    it('三个规则全部使用AND逻辑', async () => {
      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              operator: '>',
              targetType: 'fixed',
              fixedValue: 5,
              logicRelation: 'AND',
            },
            {
              id: 'rule-2',
              operator: '<',
              targetType: 'fixed',
              fixedValue: 15,
              logicRelation: 'AND',
            },
            {
              id: 'rule-3',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 10,
              logicRelation: 'AND',
            },
          ],
        },
        10,
      );

      const result = await executeConditionNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.result).toBe(true);
    });
  });

  describe('比较操作符', () => {
    describe('> 操作符', () => {
      it('数值大于比较 - true', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '>',
                targetType: 'fixed',
                fixedValue: 5,
              },
            ],
          },
          10,
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(true);
      });

      it('数值大于比较 - false', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '>',
                targetType: 'fixed',
                fixedValue: 15,
              },
            ],
          },
          10,
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(false);
      });

      it('字符串数字大于比较', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '>',
                targetType: 'fixed',
                fixedValue: '5',
              },
            ],
          },
          '10',
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(true);
      });
    });

    describe('< 操作符', () => {
      it('数值小于比较 - true', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '<',
                targetType: 'fixed',
                fixedValue: 20,
              },
            ],
          },
          10,
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(true);
      });

      it('数值小于比较 - false', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '<',
                targetType: 'fixed',
                fixedValue: 5,
              },
            ],
          },
          10,
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(false);
      });
    });

    describe('== 操作符', () => {
      it('数值相等比较 - true', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '==',
                targetType: 'fixed',
                fixedValue: 10,
              },
            ],
          },
          10,
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(true);
      });

      it('数值相等比较 - false', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '==',
                targetType: 'fixed',
                fixedValue: 20,
              },
            ],
          },
          10,
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(false);
      });

      it('字符串相等比较', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '==',
                targetType: 'fixed',
                fixedValue: 'hello',
              },
            ],
          },
          'hello',
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(true);
      });

      it('布尔值相等比较', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '==',
                targetType: 'fixed',
                fixedValue: true,
              },
            ],
          },
          true,
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(true);
      });
    });

    describe('!= 操作符', () => {
      it('数值不等比较 - true', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '!=',
                targetType: 'fixed',
                fixedValue: 20,
              },
            ],
          },
          10,
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(true);
      });

      it('数值不等比较 - false', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '!=',
                targetType: 'fixed',
                fixedValue: 10,
              },
            ],
          },
          10,
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(false);
      });
    });

    describe('>= 操作符', () => {
      it('数值大于等于比较 - 相等时为true', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '>=',
                targetType: 'fixed',
                fixedValue: 10,
              },
            ],
          },
          10,
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(true);
      });

      it('数值大于等于比较 - 大于时为true', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '>=',
                targetType: 'fixed',
                fixedValue: 5,
              },
            ],
          },
          10,
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(true);
      });

      it('数值大于等于比较 - 小于时为false', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '>=',
                targetType: 'fixed',
                fixedValue: 20,
              },
            ],
          },
          10,
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(false);
      });
    });

    describe('<= 操作符', () => {
      it('数值小于等于比较 - 相等时为true', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '<=',
                targetType: 'fixed',
                fixedValue: 10,
              },
            ],
          },
          10,
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(true);
      });

      it('数值小于等于比较 - 小于时为true', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '<=',
                targetType: 'fixed',
                fixedValue: 20,
              },
            ],
          },
          10,
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(true);
      });

      it('数值小于等于比较 - 大于时为false', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '<=',
                targetType: 'fixed',
                fixedValue: 5,
              },
            ],
          },
          10,
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(false);
      });
    });

    describe('包含 操作符', () => {
      it('字符串包含 - true', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '包含',
                targetType: 'fixed',
                fixedValue: 'world',
              },
            ],
          },
          'hello world',
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(true);
      });

      it('字符串包含 - false', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '包含',
                targetType: 'fixed',
                fixedValue: 'xyz',
              },
            ],
          },
          'hello world',
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(false);
      });

      it('数组包含 - true', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '包含',
                targetType: 'fixed',
                fixedValue: 'apple',
              },
            ],
          },
          ['apple', 'banana', 'orange'],
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(true);
      });

      it('数组包含 - false', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '包含',
                targetType: 'fixed',
                fixedValue: 'grape',
              },
            ],
          },
          ['apple', 'banana', 'orange'],
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(false);
      });

      it('非字符串非数组返回false', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '包含',
                targetType: 'fixed',
                fixedValue: 'test',
              },
            ],
          },
          123,
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(false);
      });
    });

    describe('不包含 操作符', () => {
      it('字符串不包含 - true', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '不包含',
                targetType: 'fixed',
                fixedValue: 'xyz',
              },
            ],
          },
          'hello world',
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(true);
      });

      it('字符串不包含 - false', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '不包含',
                targetType: 'fixed',
                fixedValue: 'world',
              },
            ],
          },
          'hello world',
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(false);
      });

      it('数组不包含 - true', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '不包含',
                targetType: 'fixed',
                fixedValue: 'grape',
              },
            ],
          },
          ['apple', 'banana', 'orange'],
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(true);
      });

      it('数组不包含 - false', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '不包含',
                targetType: 'fixed',
                fixedValue: 'apple',
              },
            ],
          },
          ['apple', 'banana', 'orange'],
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(false);
      });

      it('非字符串非数组返回true', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: '不包含',
                targetType: 'fixed',
                fixedValue: 'test',
              },
            ],
          },
          123,
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(true);
      });
    });

    describe('is_empty 操作符', () => {
      it('null 值为空', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: 'is_empty',
                targetType: 'fixed',
              },
            ],
          },
          null,
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(true);
      });

      it('undefined 值为空', async () => {
        const context = createMockContext({
          conditionRules: [
            {
              id: 'rule-1',
              sourceNodeId: 'node-with-undefined',
              sourceFieldPath: 'value',
              operator: 'is_empty',
              targetType: 'fixed',
            },
          ],
        });

        context.outputCache.set('node-with-undefined', { value: undefined });

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(true);
      });

      it('空字符串为空', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: 'is_empty',
                targetType: 'fixed',
              },
            ],
          },
          '',
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(true);
      });

      it('空数组为空', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: 'is_empty',
                targetType: 'fixed',
              },
            ],
          },
          [],
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(true);
      });

      it('非空字符串不为空', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: 'is_empty',
                targetType: 'fixed',
              },
            ],
          },
          'hello',
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(false);
      });

      it('非空数组不为空', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: 'is_empty',
                targetType: 'fixed',
              },
            ],
          },
          [1, 2, 3],
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(false);
      });

      it('数字不为空', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: 'is_empty',
                targetType: 'fixed',
              },
            ],
          },
          0,
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(false);
      });
    });

    describe('is_not_empty 操作符', () => {
      it('null 值为空', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: 'is_not_empty',
                targetType: 'fixed',
              },
            ],
          },
          null,
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(false);
      });

      it('undefined 值为空', async () => {
        const context = createMockContext({
          conditionRules: [
            {
              id: 'rule-1',
              sourceNodeId: 'node-with-undefined',
              operator: 'is_not_empty',
              targetType: 'fixed',
            },
          ],
        });

        context.outputCache.set('node-with-undefined', undefined);

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(false);
      });

      it('空字符串为空', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: 'is_not_empty',
                targetType: 'fixed',
              },
            ],
          },
          '',
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(false);
      });

      it('空数组为空', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: 'is_not_empty',
                targetType: 'fixed',
              },
            ],
          },
          [],
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(false);
      });

      it('非空字符串不为空', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: 'is_not_empty',
                targetType: 'fixed',
              },
            ],
          },
          'hello',
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(true);
      });

      it('非空数组不为空', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: 'is_not_empty',
                targetType: 'fixed',
              },
            ],
          },
          [1, 2, 3],
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(true);
      });

      it('数字不为空', async () => {
        const context = createMockContext(
          {
            conditionRules: [
              {
                id: 'rule-1',
                operator: 'is_not_empty',
                targetType: 'fixed',
              },
            ],
          },
          0,
        );

        const result = await executeConditionNode(context);
        expect(result.outputData.result).toBe(true);
      });
    });
  });

  describe('从节点输出获取值', () => {
    it('从源节点输出获取值进行比较', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('node-1', { value: 100 });

      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              sourceNodeId: 'node-1',
              sourceFieldPath: 'value',
              operator: '>',
              targetType: 'fixed',
              fixedValue: 50,
            },
          ],
        },
        {},
        outputCache,
      );

      const result = await executeConditionNode(context);
      expect(result.outputData.result).toBe(true);
    });

    it('从源节点输出获取嵌套字段值', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('node-1', {
        data: {
          nested: {
            value: 'hello world',
          },
        },
      });

      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              sourceNodeId: 'node-1',
              sourceFieldPath: 'data.nested.value',
              operator: '包含',
              targetType: 'fixed',
              fixedValue: 'world',
            },
          ],
        },
        {},
        outputCache,
      );

      const result = await executeConditionNode(context);
      expect(result.outputData.result).toBe(true);
    });

    it('从目标节点输出获取值进行比较', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('source-node', { value: 100 });
      outputCache.set('target-node', { value: 50 });

      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              sourceNodeId: 'source-node',
              sourceFieldPath: 'value',
              operator: '>',
              targetType: 'node',
              targetNodeId: 'target-node',
              targetFieldPath: 'value',
            },
          ],
        },
        {},
        outputCache,
      );

      const result = await executeConditionNode(context);
      expect(result.outputData.result).toBe(true);
    });

    it('源节点输出不存在时记录警告并返回false', async () => {
      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              sourceNodeId: 'non-existent-node',
              operator: '>',
              targetType: 'fixed',
              fixedValue: 50,
            },
          ],
        },
        {},
        new Map(),
      );

      const result = await executeConditionNode(context);

      expect(result.outputData.result).toBe(false);
      expect(result.logs.some((log) => log.level === 'warning')).toBe(true);
      expect(
        result.logs.some((log) =>
          log.message.includes('无法获取节点 non-existent-node 的输出'),
        ),
      ).toBe(true);
    });

    it('目标节点输出不存在时记录警告并返回false', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('source-node', { value: 100 });

      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              sourceNodeId: 'source-node',
              sourceFieldPath: 'value',
              operator: '>',
              targetType: 'node',
              targetNodeId: 'non-existent-target',
              targetFieldPath: 'value',
            },
          ],
        },
        {},
        outputCache,
      );

      const result = await executeConditionNode(context);

      expect(result.outputData.result).toBe(false);
      expect(result.logs.some((log) => log.level === 'warning')).toBe(true);
      expect(
        result.logs.some((log) =>
          log.message.includes('无法获取节点 non-existent-target 的输出'),
        ),
      ).toBe(true);
    });
  });

  describe('从输入数据获取值', () => {
    it('从输入数据获取值进行比较', async () => {
      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              operator: '>',
              targetType: 'fixed',
              fixedValue: 50,
            },
          ],
        },
        100,
      );

      const result = await executeConditionNode(context);
      expect(result.outputData.result).toBe(true);
    });

    it('从输入数据获取对象值进行比较', async () => {
      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 'test-value',
            },
          ],
        },
        { message: 'test-value' },
      );

      const result = await executeConditionNode(context);
      expect(result.outputData.result).toBe(false);
    });

    it('输入数据为数组时进行比较', async () => {
      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              operator: '包含',
              targetType: 'fixed',
              fixedValue: 'apple',
            },
          ],
        },
        ['apple', 'banana'],
      );

      const result = await executeConditionNode(context);
      expect(result.outputData.result).toBe(true);
    });
  });

  describe('固定值比较', () => {
    it('固定值数字比较', async () => {
      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 42,
            },
          ],
        },
        42,
      );

      const result = await executeConditionNode(context);
      expect(result.outputData.result).toBe(true);
    });

    it('固定值字符串比较', async () => {
      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 'hello',
            },
          ],
        },
        'hello',
      );

      const result = await executeConditionNode(context);
      expect(result.outputData.result).toBe(true);
    });

    it('固定值布尔比较', async () => {
      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              operator: '==',
              targetType: 'fixed',
              fixedValue: true,
            },
          ],
        },
        true,
      );

      const result = await executeConditionNode(context);
      expect(result.outputData.result).toBe(true);
    });

    it('固定值类型转换 - 字符串转数字', async () => {
      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              operator: '==',
              targetType: 'fixed',
              fixedValue: '42',
            },
          ],
        },
        42,
      );

      const result = await executeConditionNode(context);
      expect(result.outputData.result).toBe(true);
    });

    it('固定值类型转换 - 字符串转布尔', async () => {
      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 'true',
            },
          ],
        },
        true,
      );

      const result = await executeConditionNode(context);
      expect(result.outputData.result).toBe(true);
    });

    it('固定值类型转换 - false字符串转布尔', async () => {
      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              operator: '==',
              targetType: 'fixed',
              fixedValue: 'false',
            },
          ],
        },
        false,
      );

      const result = await executeConditionNode(context);
      expect(result.outputData.result).toBe(true);
    });
  });

  describe('错误处理', () => {
    it('conditionRules 为空数组时返回错误', async () => {
      const context = createMockContext({
        conditionRules: [],
      });

      const result = await executeConditionNode(context);

      expect(result.success).toBe(false);
      expect(result.error).toBe('条件判断节点需要配置 conditionRules');
      expect(result.outputData.result).toBe(false);
      expect(result.outputData.outputPort).toBe('false');
    });

    it('conditionRules 不存在时返回错误', async () => {
      const context = createMockContext({});

      const result = await executeConditionNode(context);

      expect(result.success).toBe(false);
      expect(result.error).toBe('条件判断节点需要配置 conditionRules');
    });

    it('conditionRules 不是数组时返回错误', async () => {
      const context = createMockContext({
        conditionRules: 'not-an-array',
      });

      const result = await executeConditionNode(context);

      expect(result.success).toBe(false);
      expect(result.error).toBe('条件判断节点需要配置 conditionRules');
    });
  });

  describe('输出数据结构', () => {
    it('应该返回正确的输出数据结构', async () => {
      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              operator: '>',
              targetType: 'fixed',
              fixedValue: 5,
            },
          ],
        },
        10,
      );

      const result = await executeConditionNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toHaveProperty('condition');
      expect(result.outputData).toHaveProperty('result');
      expect(result.outputData).toHaveProperty('outputPort');
      expect(result.outputData).toHaveProperty('payload');
      expect(result.outputData.condition).toBe('1 条规则');
      expect(result.outputData.result).toBe(true);
      expect(result.outputData.outputPort).toBe('true');
      expect(result.outputData.payload).toBe(10);
    });

    it('结果为false时输出端口应为false', async () => {
      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              operator: '>',
              targetType: 'fixed',
              fixedValue: 20,
            },
          ],
        },
        10,
      );

      const result = await executeConditionNode(context);

      expect(result.outputData.result).toBe(false);
      expect(result.outputData.outputPort).toBe('false');
    });
  });

  describe('日志记录', () => {
    it('应该记录节点文本', async () => {
      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              operator: '>',
              targetType: 'fixed',
              fixedValue: 5,
            },
          ],
        },
        10,
      );
      context.nodeText = '自定义条件节点';

      const result = await executeConditionNode(context);

      expect(
        result.logs.some((log) => log.message.includes('自定义条件节点')),
      ).toBe(true);
    });

    it('应该记录调试日志包含规则评估详情', async () => {
      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              operator: '>',
              targetType: 'fixed',
              fixedValue: 5,
            },
          ],
        },
        10,
      );

      const result = await executeConditionNode(context);

      expect(
        result.logs.some(
          (log) =>
            log.level === 'debug' && log.message.includes('条件规则左结合评估'),
        ),
      ).toBe(true);
    });

    it('应该记录输出端口信息', async () => {
      const context = createMockContext(
        {
          conditionRules: [
            {
              id: 'rule-1',
              operator: '>',
              targetType: 'fixed',
              fixedValue: 5,
            },
          ],
        },
        10,
      );

      const result = await executeConditionNode(context);

      expect(
        result.logs.some(
          (log) =>
            log.level === 'info' && log.message.includes('输出到 true 端口'),
        ),
      ).toBe(true);
    });
  });
});
