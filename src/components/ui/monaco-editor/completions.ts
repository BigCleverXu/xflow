import type { languages, Position, IRange, editor } from 'monaco-editor'
import type { JsonSchema } from '@/types/schema'

export type SupportedLanguage =
  | 'javascript'
  | 'json'
  | 'sql'
  | 'mustache'
  | 'plaintext'

export const CompletionItemKind = {
  Method: 0,
  Function: 1,
  Constructor: 2,
  Field: 3,
  Variable: 4,
  Class: 5,
  Struct: 6,
  Interface: 7,
  Module: 8,
  Property: 9,
  Event: 10,
  Operator: 11,
  Unit: 12,
  Value: 13,
  Constant: 14,
  Enum: 15,
  EnumMember: 16,
  Keyword: 17,
  Text: 18,
  Color: 19,
  File: 20,
  Reference: 21,
  Customcolor: 22,
  Folder: 23,
  TypeParameter: 24,
  User: 25,
  Issue: 26,
  Snippet: 27,
}

export const InsertTextRule = {
  None: 0,
  InsertAsSnippet: 4,
}

export interface CodeSnippet {
  label: string
  kind: number
  insertText: string
  insertTextRules?: number
  documentation?: string
  detail?: string
  sortText?: string
  tags?: number[]
}

export interface LanguageCompletionConfig {
  triggerCharacters: string[]
  snippets: CodeSnippet[]
  contextKeywords?: string[]
  bestPractices?: string[]
}

const javascriptSnippets: CodeSnippet[] = [
  {
    label: 'async function',
    kind: CompletionItemKind.Snippet,
    insertText: [
      'async function ${1:funcName}(${2:params}) {',
      '\t${3:// body}',
      '\treturn ${4:result};',
      '}',
    ].join('\n'),
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '异步函数定义',
    detail: '异步函数',
    sortText: '1',
  },
  {
    label: 'arrow function',
    kind: CompletionItemKind.Snippet,
    insertText: 'const ${1:name} = (${2:params}) => ${3:expression};',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '箭头函数',
    detail: '箭头函数',
    sortText: '1',
  },
  {
    label: 'try-catch',
    kind: CompletionItemKind.Snippet,
    insertText: ['try {', '\t${1:// code}', '} catch (error) {', '}'].join(
      '\n',
    ),
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '错误处理块',
    detail: '错误处理',
    sortText: '1',
  },
  {
    label: 'Promise',
    kind: CompletionItemKind.Snippet,
    insertText: [
      'new Promise((resolve, reject) => {',
      '\t${1:// async operation}',
      '\tresolve(${2:result});',
      '})',
    ].join('\n'),
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: 'Promise 构造',
    detail: 'Promise',
    sortText: '1',
  },
  {
    label: 'setTimeout',
    kind: CompletionItemKind.Function,
    insertText: 'setTimeout(() => {\n\t${1:// code}\n}, ${2:1000});',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '延时执行',
    detail: '定时器',
    sortText: '1',
  },
  {
    label: 'setInterval',
    kind: CompletionItemKind.Function,
    insertText:
      'const timer = setInterval(() => {\n\t${1:// code}\n}, ${2:1000});',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '定时循环执行',
    detail: '循环定时器',
    sortText: '1',
  },
  {
    label: 'fetch',
    kind: CompletionItemKind.Function,
    insertText: [
      'fetch("${1:url}")',
      '  .then(response => response.json())',
      '  .then(data => {',
      '  })',
      '  .catch(error => ',
    ].join('\n'),
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: 'HTTP 请求',
    detail: 'Fetch API',
    sortText: '1',
  },
  {
    label: 'console.log',
    kind: CompletionItemKind.Function,
    insertText: 'console.log(${1:value});',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '控制台日志输出',
    detail: '控制台日志',
    sortText: '2',
  },
  {
    label: 'JSON.parse',
    kind: CompletionItemKind.Function,
    insertText: 'JSON.parse(${1:string});',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '解析 JSON 字符串',
    detail: 'JSON 解析',
    sortText: '2',
  },
  {
    label: 'JSON.stringify',
    kind: CompletionItemKind.Function,
    insertText: 'JSON.stringify(${1:object}, null, 2);',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '序列化为 JSON 字符串',
    detail: 'JSON 序列化',
    sortText: '2',
  },
  {
    label: 'Array.forEach',
    kind: CompletionItemKind.Method,
    insertText: '${1:array}.forEach(item => {\n\t${2:// code}\n});',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '数组遍历',
    detail: '数组遍历',
    sortText: '2',
  },
  {
    label: 'Array.map',
    kind: CompletionItemKind.Method,
    insertText: '${1:array}.map(item => ${2:item});',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '数组映射',
    detail: '数组映射',
    sortText: '2',
  },
  {
    label: 'Array.filter',
    kind: CompletionItemKind.Method,
    insertText: '${1:array}.filter(item => ${2:condition});',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '数组过滤',
    detail: '数组过滤',
    sortText: '2',
  },
  {
    label: 'Array.reduce',
    kind: CompletionItemKind.Method,
    insertText: '${1:array}.reduce((acc, item) => ${2:acc}, ${3:initial});',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '数组归约',
    detail: '数组归约',
    sortText: '2',
  },
  {
    label: 'Object.keys',
    kind: CompletionItemKind.Function,
    insertText: 'Object.keys(${1:object});',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '获取对象键数组',
    detail: '对象键',
    sortText: '2',
  },
  {
    label: 'Object.values',
    kind: CompletionItemKind.Function,
    insertText: 'Object.values(${1:object});',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '获取对象值数组',
    detail: '对象值',
    sortText: '2',
  },
]

const jsonSnippets: CodeSnippet[] = []

const sqlSnippets: CodeSnippet[] = [
  {
    label: 'SELECT',
    kind: CompletionItemKind.Snippet,
    insertText: [
      'SELECT ${1:columns}',
      'FROM ${2:table}',
      'WHERE ${3:condition};',
    ].join('\n'),
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: 'SELECT 查询语句',
    detail: '查询',
    sortText: '0',
  },
  {
    label: 'SELECT *',
    kind: CompletionItemKind.Snippet,
    insertText: 'SELECT * FROM ${1:table} WHERE ${2:condition};',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '查询所有列',
    detail: '全表查询',
    sortText: '0',
  },
  {
    label: 'INSERT',
    kind: CompletionItemKind.Snippet,
    insertText: [
      'INSERT INTO ${1:table} (${2:columns})',
      'VALUES (${3:values});',
    ].join('\n'),
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: 'INSERT 插入语句',
    detail: '插入',
    sortText: '0',
  },
  {
    label: 'UPDATE',
    kind: CompletionItemKind.Snippet,
    insertText: [
      'UPDATE ${1:table}',
      'SET ${2:column} = ${3:value}',
      'WHERE ${4:condition};',
    ].join('\n'),
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: 'UPDATE 更新语句',
    detail: '更新',
    sortText: '0',
  },
  {
    label: 'DELETE',
    kind: CompletionItemKind.Snippet,
    insertText: 'DELETE FROM ${1:table} WHERE ${2:condition};',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: 'DELETE 删除语句',
    detail: '删除',
    sortText: '0',
  },
  {
    label: 'JOIN',
    kind: CompletionItemKind.Snippet,
    insertText: [
      'SELECT ${1:columns}',
      'FROM ${2:table1}',
      'JOIN ${3:table2} ON ${2:table1}.${4:id} = ${3:table2}.${4:id};',
    ].join('\n'),
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: 'JOIN 连接查询',
    detail: '连接查询',
    sortText: '1',
  },
  {
    label: 'LEFT JOIN',
    kind: CompletionItemKind.Snippet,
    insertText: [
      'SELECT ${1:columns}',
      'FROM ${2:table1}',
      'LEFT JOIN ${3:table2} ON ${2:table1}.${4:id} = ${3:table2}.${4:id};',
    ].join('\n'),
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '左连接查询',
    detail: '左连接',
    sortText: '1',
  },
  {
    label: 'GROUP BY',
    kind: CompletionItemKind.Snippet,
    insertText: [
      'SELECT ${1:column}, COUNT(*) as count',
      'FROM ${2:table}',
      'GROUP BY ${1:column}',
      'ORDER BY count DESC;',
    ].join('\n'),
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '分组统计查询',
    detail: '分组查询',
    sortText: '1',
  },
  {
    label: 'ORDER BY',
    kind: CompletionItemKind.Snippet,
    insertText: 'ORDER BY ${1:column} ${2:ASC|DESC};',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '排序',
    detail: '排序',
    sortText: '1',
  },
  {
    label: 'LIMIT',
    kind: CompletionItemKind.Snippet,
    insertText: 'LIMIT ${1:10} OFFSET ${2:0};',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '分页限制',
    detail: '分页',
    sortText: '1',
  },
  {
    label: 'CREATE TABLE',
    kind: CompletionItemKind.Snippet,
    insertText: [
      'CREATE TABLE ${1:table_name} (',
      '  id INT PRIMARY KEY AUTO_INCREMENT,',
      '  ${2:column} VARCHAR(255) NOT NULL,',
      '  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
      ');',
    ].join('\n'),
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '创建表',
    detail: '建表',
    sortText: '2',
  },
  {
    label: 'COUNT',
    kind: CompletionItemKind.Function,
    insertText: 'COUNT(${1:*})',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '计数函数',
    detail: '计数',
    sortText: '2',
  },
  {
    label: 'SUM',
    kind: CompletionItemKind.Function,
    insertText: 'SUM(${1:column})',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '求和函数',
    detail: '求和',
    sortText: '2',
  },
  {
    label: 'AVG',
    kind: CompletionItemKind.Function,
    insertText: 'AVG(${1:column})',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '平均值函数',
    detail: '平均值',
    sortText: '2',
  },
  {
    label: 'MAX',
    kind: CompletionItemKind.Function,
    insertText: 'MAX(${1:column})',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '最大值函数',
    detail: '最大值',
    sortText: '2',
  },
  {
    label: 'MIN',
    kind: CompletionItemKind.Function,
    insertText: 'MIN(${1:column})',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '最小值函数',
    detail: '最小值',
    sortText: '2',
  },
  {
    label: 'CASE WHEN',
    kind: CompletionItemKind.Snippet,
    insertText: [
      'CASE',
      '  WHEN ${1:condition1} THEN ${2:result1}',
      '  WHEN ${3:condition2} THEN ${4:result2}',
      '  ELSE ${5:default_result}',
      'END',
    ].join('\n'),
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '条件表达式',
    detail: '条件',
    sortText: '2',
  },
]

const mustacheSnippets: CodeSnippet[] = [
  {
    label: '{{variable}}',
    kind: CompletionItemKind.Snippet,
    insertText: '{{${1:variable}}}',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '变量插值',
    detail: '变量',
    sortText: '0',
  },
  {
    label: '{{{unescaped}}}',
    kind: CompletionItemKind.Snippet,
    insertText: '{{{${1:variable}}}}',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '非转义变量插值',
    detail: '非转义变量',
    sortText: '0',
  },
  {
    label: '{{#section}}',
    kind: CompletionItemKind.Snippet,
    insertText: '{{#${1:section}}}\n\t${2:content}\n{{/${1:section}}}',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '区块/循环',
    detail: '区块',
    sortText: '0',
  },
  {
    label: '{{^inverted}}',
    kind: CompletionItemKind.Snippet,
    insertText:
      '{{^${1:variable}}}\n\t${2:content when falsy}\n{{/${1:variable}}}',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '反向区块（当值为假时显示）',
    detail: '反向区块',
    sortText: '0',
  },
  {
    label: '{{.}}',
    kind: CompletionItemKind.Snippet,
    insertText: '{{.}}',
    insertTextRules: InsertTextRule.None,
    documentation: '当前项（在循环中）',
    detail: '当前项',
    sortText: '1',
  },
  {
    label: '{{!comment}}',
    kind: CompletionItemKind.Snippet,
    insertText: '{{! ${1:comment} }}',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '注释（不会渲染）',
    detail: '注释',
    sortText: '2',
  },
  {
    label: '{{>partial}}',
    kind: CompletionItemKind.Snippet,
    insertText: '{{> ${1:partial_name} }}',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '部分模板引用',
    detail: '部分模板',
    sortText: '2',
  },
  {
    label: 'if-else',
    kind: CompletionItemKind.Snippet,
    insertText: [
      '{{#${1:condition}}}',
      '  ${2:true content}',
      '{{/${1:condition}}}',
      '{{^${1:condition}}}',
      '  ${3:false content}',
      '{{/${1:condition}}}',
    ].join('\n'),
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '条件判断',
    detail: '条件',
    sortText: '1',
  },
  {
    label: 'each loop',
    kind: CompletionItemKind.Snippet,
    insertText: ['{{#${1:items}}}', '  {{.}}', '{{/${1:items}}}'].join('\n'),
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '遍历数组',
    detail: '循环',
    sortText: '1',
  },
  {
    label: 'nested access',
    kind: CompletionItemKind.Snippet,
    insertText: '{{${1:object}.${2:property}}}',
    insertTextRules: InsertTextRule.InsertAsSnippet,
    documentation: '嵌套属性访问',
    detail: '嵌套访问',
    sortText: '1',
  },
]

export const languageCompletionConfigs: Record<
  SupportedLanguage,
  LanguageCompletionConfig
> = {
  javascript: {
    triggerCharacters: ['.', '(', '{', '"', "'", ' '],
    snippets: javascriptSnippets,
    contextKeywords: [],
    bestPractices: ['避免阻塞操作', '使用异步函数处理耗时操作'],
  },
  json: {
    triggerCharacters: ['"', '{', '[', ':', ','],
    snippets: jsonSnippets,
    bestPractices: [
      '使用双引号包裹键名',
      '确保 JSON 格式正确',
      '使用格式化工具验证',
    ],
  },
  sql: {
    triggerCharacters: [' ', '(', ','],
    snippets: sqlSnippets,
    bestPractices: [
      '使用参数化查询防止 SQL 注入',
      '为常用查询字段创建索引',
      '使用 LIMIT 限制结果集大小',
    ],
  },
  mustache: {
    triggerCharacters: ['{'],
    snippets: mustacheSnippets,
    bestPractices: [
      '使用 {{{}}} 输出 HTML 内容',
      '使用 {{#}} {{/}} 进行条件判断',
      '避免在模板中编写复杂逻辑',
    ],
  },
  plaintext: {
    triggerCharacters: [],
    snippets: [],
    bestPractices: [],
  },
}

export function getRange(model: editor.ITextModel, position: Position): IRange {
  const word = model.getWordUntilPosition(position)
  return {
    startLineNumber: position.lineNumber,
    endLineNumber: position.lineNumber,
    startColumn: word.startColumn,
    endColumn: word.endColumn,
  }
}

export function createCompletionProvider(
  monaco: typeof import('monaco-editor'),
  language: SupportedLanguage,
): languages.CompletionItemProvider {
  const config = languageCompletionConfigs[language]

  return {
    triggerCharacters: config.triggerCharacters,
    provideCompletionItems: (model, position) => {
      const range = getRange(model, position)

      const suggestions: languages.CompletionItem[] = config.snippets.map(
        (snippet) => ({
          label: snippet.label,
          kind: snippet.kind,
          insertText: snippet.insertText,
          insertTextRules: snippet.insertTextRules,
          documentation: snippet.documentation,
          detail: snippet.detail,
          sortText: snippet.sortText,
          range,
        }),
      )

      return { suggestions }
    },
  }
}

export function registerCompletionProvider(
  monaco: typeof import('monaco-editor'),
  language: SupportedLanguage,
): void {
  const config = languageCompletionConfigs[language]

  if (!config.snippets.length) {
    return
  }

  const provider = createCompletionProvider(monaco, language)
  monaco.languages.registerCompletionItemProvider(language, provider)
}

export function registerAllCompletionProviders(
  monaco: typeof import('monaco-editor'),
): void {
  ;(Object.keys(languageCompletionConfigs) as SupportedLanguage[]).forEach(
    (language) => {
      registerCompletionProvider(monaco, language)
    },
  )
}

export function getBestPractices(language: SupportedLanguage): string[] {
  return languageCompletionConfigs[language]?.bestPractices || []
}

export function getContextKeywords(language: SupportedLanguage): string[] {
  return languageCompletionConfigs[language]?.contextKeywords || []
}

function getTypeLabel(schema: JsonSchema): string {
  if (schema.type === 'object' && schema.properties) {
    const props = Object.keys(schema.properties).join(', ')
    return `object {${props}}`
  }
  if (schema.type === 'array' && schema.items) {
    return `array<${getTypeLabel(schema.items)}>`
  }
  return schema.type || 'any'
}

function generateSnippetFromSchema(schema: JsonSchema): string {
  if (schema.type === 'object' && schema.properties) {
    const entries = Object.entries(schema.properties).map(([key, value]) => {
      const defaultVal = getDefaultValueForSchema(value)
      return `"${key}": ${defaultVal}`
    })
    return `{ ${entries.join(', ')} }`
  }
  if (schema.type === 'array' && schema.items) {
    return `[${generateSnippetFromSchema(schema.items)}]`
  }
  return getDefaultValueForSchema(schema)
}

function getDefaultValueForSchema(schema: JsonSchema): string {
  if (schema.type === 'string') {
    return '""'
  }
  if (schema.type === 'number') {
    return '0'
  }
  if (schema.type === 'boolean') {
    return 'false'
  }
  if (schema.type === 'null') {
    return 'null'
  }
  if (schema.type === 'object' && schema.properties) {
    const entries = Object.entries(schema.properties).map(([key, value]) => {
      return `"${key}": ${getDefaultValueForSchema(value)}`
    })
    return `{ ${entries.join(', ')} }`
  }
  if (schema.type === 'array' && schema.items) {
    return `[${getDefaultValueForSchema(schema.items)}]`
  }
  return 'null'
}

export function createSchemaCompletionProvider(
  monaco: typeof import('monaco-editor'),
  schema: JsonSchema,
): languages.CompletionItemProvider {
  return {
    triggerCharacters: ['"', '{', '}', ':', ','],
    provideCompletionItems: (model, position) => {
      const range = getRange(model, position)
      const suggestions: languages.CompletionItem[] = []

      const textBefore = model.getValueInRange({
        startLineNumber: position.lineNumber,
        startColumn: 1,
        endLineNumber: position.lineNumber,
        endColumn: position.column,
      })

      if (schema.type === 'object' && schema.properties) {
        const isInsideObject =
          textBefore.includes('"') && !textBefore.includes('}')
        const isAfterColon = textBefore.includes(':')

        if (isAfterColon) {
          const currentKey = textBefore.split('"').pop() || ''
          Object.entries(schema.properties).forEach(([key, value]) => {
            if (
              key.toLowerCase().includes(currentKey.toLowerCase()) ||
              currentKey === ''
            ) {
              const insertText = generateSnippetFromSchema(value)
              suggestions.push({
                label: key,
                kind: monaco.languages.CompletionItemKind.Property,
                insertText,
                insertTextRules:
                  monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                documentation: `Type: ${getTypeLabel(value)}`,
                detail: getTypeLabel(value),
                range,
              })
            }
          })
        } else if (isInsideObject) {
          Object.keys(schema.properties).forEach((key) => {
            const value = schema.properties![key]
            suggestions.push({
              label: key,
              kind: monaco.languages.CompletionItemKind.Property,
              insertText: `"${key}": `,
              insertTextRules:
                monaco.languages.CompletionItemInsertTextRule.KeepWhitespace,
              documentation: `Type: ${getTypeLabel(value)}`,
              detail: getTypeLabel(value),
              range,
            })
          })
        } else {
          Object.entries(schema.properties).forEach(([key, value]) => {
            const insertText = `"${key}": ${generateSnippetFromSchema(value)}`
            suggestions.push({
              label: key,
              kind: monaco.languages.CompletionItemKind.Snippet,
              insertText,
              insertTextRules:
                monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: `Type: ${getTypeLabel(value)}`,
              detail: getTypeLabel(value),
              sortText: '0',
              range,
            })
          })
        }
      }

      if (schema.type === 'array' && schema.items) {
        const insertText = generateSnippetFromSchema(schema.items)
        suggestions.push({
          label: 'New item',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText,
          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: `Array item type: ${getTypeLabel(schema.items)}`,
          detail: getTypeLabel(schema.items),
          sortText: '0',
          range,
        })
      }

      return { suggestions }
    },
  }
}

export function registerSchemaCompletionProvider(
  monaco: typeof import('monaco-editor'),
  schema: JsonSchema,
): void {
  const provider = createSchemaCompletionProvider(monaco, schema)
  monaco.languages.registerCompletionItemProvider('json', provider)
}
