import { describe, it, expect } from 'vitest'
import { DataType } from '@/types/model/node'
import type { OutputProperty } from '@/types/model/node'
import type { UpstreamNode } from '@/composables/useUpstreamNodes'
import { buildCascaderOptions, buildNestedOptions } from '@/composables/useUpstreamNodes'

describe('useUpstreamNodes', () => {
  describe('buildNestedOptions', () => {
    it('应该为对象类型属性添加"(对象本身)"选项', () => {
      const properties: OutputProperty[] = [
        {
          id: 'prop-1',
          name: 'objField',
          type: DataType.OBJECT,
          children: [
            { id: 'child-1', name: 'subField1', type: DataType.STRING },
            { id: 'child-2', name: 'subField2', type: DataType.NUMBER }
          ]
        }
      ]

      const options = buildNestedOptions(properties)

      expect(options).toHaveLength(1)
      expect(options[0].value).toBe('objField')
      expect(options[0].label).toBe('objField')
      expect(options[0].dataType).toBe(DataType.OBJECT)
      expect(options[0].children).toBeDefined()
      expect(options[0].children).toHaveLength(3)
      expect(options[0].children![0].value).toBe('')
      expect(options[0].children![0].label).toBe('(对象本身)')
      expect(options[0].children![0].dataType).toBe(DataType.OBJECT)
      expect(options[0].children![1].value).toBe('objField.subField1')
      expect(options[0].children![1].label).toBe('subField1')
      expect(options[0].children![2].value).toBe('objField.subField2')
      expect(options[0].children![2].label).toBe('subField2')
    })

    it('应该为非对象类型属性不添加"(对象本身)"选项', () => {
      const properties: OutputProperty[] = [
        { id: 'prop-1', name: 'name', type: DataType.STRING },
        { id: 'prop-2', name: 'count', type: DataType.NUMBER }
      ]

      const options = buildNestedOptions(properties)

      expect(options).toHaveLength(2)
      expect(options[0].value).toBe('name')
      expect(options[0].children).toBeUndefined()
      expect(options[1].value).toBe('count')
      expect(options[1].children).toBeUndefined()
    })

    it('应该支持多级嵌套对象', () => {
      const properties: OutputProperty[] = [
        {
          id: 'prop-1',
          name: 'level1',
          type: DataType.OBJECT,
          children: [
            {
              id: 'child-1',
              name: 'level2',
              type: DataType.OBJECT,
              children: [
                { id: 'child-2', name: 'level3', type: DataType.STRING }
              ]
            }
          ]
        }
      ]

      const options = buildNestedOptions(properties)

      expect(options).toHaveLength(1)
      expect(options[0].value).toBe('level1')
      expect(options[0].children).toHaveLength(2)
      expect(options[0].children![0].value).toBe('')
      expect(options[0].children![0].label).toBe('(对象本身)')
      
      const level2Option = options[0].children![1]
      expect(level2Option.value).toBe('level1.level2')
      expect(level2Option.children).toHaveLength(2)
      expect(level2Option.children![0].value).toBe('')
      expect(level2Option.children![0].label).toBe('(对象本身)')
      expect(level2Option.children![1].value).toBe('level1.level2.level3')
      expect(level2Option.children![1].label).toBe('level3')
    })

    it('应该处理空对象（无子属性）', () => {
      const properties: OutputProperty[] = [
        {
          id: 'prop-1',
          name: 'emptyObj',
          type: DataType.OBJECT,
          children: []
        }
      ]

      const options = buildNestedOptions(properties)

      expect(options).toHaveLength(1)
      expect(options[0].value).toBe('emptyObj')
      expect(options[0].children).toBeUndefined()
    })

    it('应该处理混合类型的属性列表', () => {
      const properties: OutputProperty[] = [
        { id: 'prop-1', name: 'name', type: DataType.STRING },
        {
          id: 'prop-2',
          name: 'data',
          type: DataType.OBJECT,
          children: [
            { id: 'child-1', name: 'id', type: DataType.NUMBER },
            { id: 'child-2', name: 'value', type: DataType.STRING }
          ]
        },
        { id: 'prop-3', name: 'active', type: DataType.BOOLEAN }
      ]

      const options = buildNestedOptions(properties)

      expect(options).toHaveLength(3)
      expect(options[0].value).toBe('name')
      expect(options[0].children).toBeUndefined()
      
      expect(options[1].value).toBe('data')
      expect(options[1].children).toHaveLength(3)
      expect(options[1].children![0].value).toBe('')
      expect(options[1].children![0].label).toBe('(对象本身)')
      
      expect(options[2].value).toBe('active')
      expect(options[2].children).toBeUndefined()
    })
  })

  describe('buildCascaderOptions', () => {
    it('应该为每个上游节点构建正确的选项', () => {
      const nodes: UpstreamNode[] = [
        {
          id: 'node-1',
          label: 'HTTP请求',
          type: 'http-request',
          outputType: DataType.OBJECT,
          outputProperties: [
            { id: 'prop-1', name: 'data', type: DataType.STRING },
            {
              id: 'prop-2',
              name: 'headers',
              type: DataType.OBJECT,
              children: [
                { id: 'child-1', name: 'content-type', type: DataType.STRING }
              ]
            }
          ]
        }
      ]

      const options = buildCascaderOptions(nodes)

      expect(options).toHaveLength(1)
      expect(options[0].value).toBe('node-1')
      expect(options[0].label).toBe('HTTP请求')
      expect(options[0].dataType).toBe(DataType.OBJECT)
      expect(options[0].children).toHaveLength(3)
      
      expect(options[0].children![0].value).toBe('')
      expect(options[0].children![0].label).toBe('整个节点输出')
      expect(options[0].children![0].dataType).toBe(DataType.OBJECT)
      
      expect(options[0].children![1].value).toBe('data')
      expect(options[0].children![1].label).toBe('data')
      
      expect(options[0].children![2].value).toBe('headers')
      expect(options[0].children![2].children).toHaveLength(2)
      expect(options[0].children![2].children![0].value).toBe('')
      expect(options[0].children![2].children![0].label).toBe('(对象本身)')
    })

    it('应该处理没有输出属性的节点', () => {
      const nodes: UpstreamNode[] = [
        {
          id: 'node-1',
          label: '函数节点',
          type: 'function',
          outputType: DataType.ANY
        }
      ]

      const options = buildCascaderOptions(nodes)

      expect(options).toHaveLength(1)
      expect(options[0].value).toBe('node-1')
      expect(options[0].children).toHaveLength(1)
      expect(options[0].children![0].value).toBe('')
      expect(options[0].children![0].label).toBe('整个节点输出')
    })

    it('应该按距离排序多个上游节点', () => {
      const nodes: UpstreamNode[] = [
        {
          id: 'node-2',
          label: '远距离节点',
          type: 'http-request',
          outputType: DataType.STRING,
          distance: 2
        },
        {
          id: 'node-1',
          label: '近距离节点',
          type: 'http-request',
          outputType: DataType.STRING,
          distance: 1
        }
      ]

      const options = buildCascaderOptions(nodes)

      expect(options).toHaveLength(2)
      expect(options[0].value).toBe('node-2')
      expect(options[1].value).toBe('node-1')
    })
  })
})
