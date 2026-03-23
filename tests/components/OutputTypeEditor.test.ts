import { describe, it, expect } from 'vitest'
import { DataType } from '@/types/model/node'

const generateId = (prefix: string) =>
  `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

const parseJsonToOutputType = (jsonValue: any, name: string): any => {
  const actualType = Array.isArray(jsonValue) ? 'array' : typeof jsonValue

  if (actualType === 'array') {
    const arrayProperty: any = {
      id: generateId('prop'),
      name,
      type: DataType.ARRAY,
    }
    if (jsonValue.length > 0) {
      const firstElement = jsonValue[0]
      const elementType = Array.isArray(firstElement)
        ? 'array'
        : typeof firstElement
      if (elementType === 'object' && firstElement !== null) {
        arrayProperty.children = [
          {
            id: generateId('prop'),
            name: '[0]',
            type: DataType.OBJECT,
            children: Object.keys(firstElement).map((key) =>
              parseJsonToOutputType(firstElement[key], key),
            ),
          },
        ]
      } else if (elementType === 'array') {
        arrayProperty.children = [parseJsonToOutputType(firstElement, '[0]')]
      } else {
        arrayProperty.children = [
          {
            id: generateId('prop'),
            name: '[0]',
            type:
              firstElement === null ? DataType.NULL : (elementType as DataType),
          },
        ]
      }
    }
    return arrayProperty
  }

  if (actualType === 'object' && jsonValue !== null) {
    const objectProperty: any = {
      id: generateId('prop'),
      name,
      type: DataType.OBJECT,
      children: Object.keys(jsonValue).map((key) =>
        parseJsonToOutputType(jsonValue[key], key),
      ),
    }
    return objectProperty
  }

  return {
    id: generateId('prop'),
    name,
    type: jsonValue === null ? DataType.NULL : (actualType as DataType),
  }
}

const parseJsonString = (jsonString: string): any | null => {
  try {
    const parsed = JSON.parse(jsonString)
    if (parsed === null || parsed === undefined) {
      return null
    }
    return parseJsonToOutputType(parsed, 'outputData')
  } catch {
    return null
  }
}

describe('parseJsonToOutputType', () => {
  describe('简单对象解析', () => {
    it('应该正确解析简单 JSON 对象', () => {
      const result = parseJsonToOutputType(
        { name: 'test', value: 123 },
        'outputData',
      )
      expect(result.name).toBe('outputData')
      expect(result.type).toBe(DataType.OBJECT)
      expect(result.children).toHaveLength(2)
      expect(result.children[0].name).toBe('name')
      expect(result.children[0].type).toBe(DataType.STRING)
      expect(result.children[1].name).toBe('value')
      expect(result.children[1].type).toBe(DataType.NUMBER)
    })

    it('应该正确处理布尔值', () => {
      const result = parseJsonToOutputType(
        { active: true, deleted: false },
        'outputData',
      )
      expect(result.children[0].type).toBe(DataType.BOOLEAN)
      expect(result.children[1].type).toBe(DataType.BOOLEAN)
    })

    it('应该正确处理 null 值', () => {
      const result = parseJsonToOutputType({ value: null }, 'outputData')
      expect(result.children[0].type).toBe(DataType.NULL)
    })
  })

  describe('嵌套对象解析', () => {
    it('应该正确解析嵌套 JSON 对象', () => {
      const result = parseJsonToOutputType(
        {
          result: {
            unionid: 'z21HjQliSzpw0YWxxxxx',
            boss: 'true',
          },
        },
        'outputData',
      )
      expect(result.name).toBe('outputData')
      expect(result.type).toBe(DataType.OBJECT)
      expect(result.children).toHaveLength(1)
      expect(result.children[0].name).toBe('result')
      expect(result.children[0].type).toBe(DataType.OBJECT)
      expect(result.children[0].children).toHaveLength(2)
      expect(result.children[0].children[0].name).toBe('unionid')
      expect(result.children[0].children[0].type).toBe(DataType.STRING)
      expect(result.children[0].children[1].name).toBe('boss')
      expect(result.children[0].children[1].type).toBe(DataType.STRING)
    })

    it('应该正确解析多层嵌套对象', () => {
      const result = parseJsonToOutputType(
        {
          user: {
            profile: {
              name: 'John',
              age: 30,
            },
          },
        },
        'outputData',
      )
      expect(result.children[0].name).toBe('user')
      expect(result.children[0].type).toBe(DataType.OBJECT)
      expect(result.children[0].children[0].name).toBe('profile')
      expect(result.children[0].children[0].type).toBe(DataType.OBJECT)
      expect(result.children[0].children[0].children[0].name).toBe('name')
      expect(result.children[0].children[0].children[0].type).toBe(
        DataType.STRING,
      )
      expect(result.children[0].children[0].children[1].name).toBe('age')
      expect(result.children[0].children[0].children[1].type).toBe(
        DataType.NUMBER,
      )
    })
  })

  describe('数组类型解析', () => {
    it('应该正确解析简单数组', () => {
      const result = parseJsonToOutputType([1, 2, 3], 'items')
      expect(result.name).toBe('items')
      expect(result.type).toBe(DataType.ARRAY)
      expect(result.children).toHaveLength(1)
      expect(result.children[0].name).toBe('[0]')
      expect(result.children[0].type).toBe(DataType.NUMBER)
    })

    it('应该正确解析对象数组', () => {
      const result = parseJsonToOutputType([{ id: 1 }, { id: 2 }], 'items')
      expect(result.type).toBe(DataType.ARRAY)
      expect(result.children[0].name).toBe('[0]')
      expect(result.children[0].type).toBe(DataType.OBJECT)
      expect(result.children[0].children[0].name).toBe('id')
      expect(result.children[0].children[0].type).toBe(DataType.NUMBER)
    })

    it('应该正确处理空数组', () => {
      const result = parseJsonToOutputType([], 'items')
      expect(result.type).toBe(DataType.ARRAY)
      expect(result.children).toBeUndefined()
    })
  })

  describe('空对象处理', () => {
    it('应该正确处理空对象', () => {
      const result = parseJsonToOutputType({}, 'outputData')
      expect(result.name).toBe('outputData')
      expect(result.type).toBe(DataType.OBJECT)
      expect(result.children).toHaveLength(0)
    })
  })
})

describe('parseJsonString', () => {
  it('应该正确解析有效 JSON 字符串', () => {
    const result = parseJsonString('{"name": "test", "value": 123}')
    expect(result).toBeDefined()
    expect(result.name).toBe('outputData')
    expect(result.type).toBe(DataType.OBJECT)
  })

  it('应该正确处理嵌套 JSON 字符串', () => {
    const result = parseJsonString(
      '{"result": {"unionid": "z21HjQliSzpw0YWxxxxx", "boss": "true"}}',
    )
    expect(result).toBeDefined()
    expect(result.children[0].name).toBe('result')
    expect(result.children[0].type).toBe(DataType.OBJECT)
    expect(result.children[0].children[0].name).toBe('unionid')
    expect(result.children[0].children[0].type).toBe(DataType.STRING)
  })

  it('应该对无效 JSON 返回 null', () => {
    expect(parseJsonString('{name: "test"}')).toBeNull()
    expect(parseJsonString('not json at all')).toBeNull()
    expect(parseJsonString('')).toBeNull()
  })

  it('应该正确处理数字字符串', () => {
    const result = parseJsonString('123')
    expect(result.name).toBe('outputData')
    expect(result.type).toBe(DataType.NUMBER)
  })

  it('应该正确处理布尔值字符串', () => {
    const result = parseJsonString('true')
    expect(result.name).toBe('outputData')
    expect(result.type).toBe(DataType.BOOLEAN)
  })
})
