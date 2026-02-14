import type { editor, languages } from 'monaco-editor'

export type SupportedLanguage = 'javascript' | 'json' | 'sql' | 'mustache' | 'plaintext'

export interface LanguageConfig {
  id: string
  extensions: string[]
  aliases: string[]
  mimetypes: string[]
  configuration?: languages.LanguageConfiguration
  monarchTokensProvider?: languages.IMonarchLanguage
  completionItemProvider?: languages.CompletionItemProvider
  jsonDiagnosticsOptions?: {
    validate: boolean
    schemas: unknown[]
    enableSchemaRequest: boolean
    allowComments: boolean
    trailingCommas: 'ignore' | 'error' | 'warning'
  }
}

export const languageMap: Record<SupportedLanguage, LanguageConfig> = {
  javascript: {
    id: 'javascript',
    extensions: ['.js', '.jsx', '.mjs'],
    aliases: ['JavaScript', 'js'],
    mimetypes: ['text/javascript']
  },
  json: {
    id: 'json',
    extensions: ['.json'],
    aliases: ['JSON', 'json'],
    mimetypes: ['application/json'],
    jsonDiagnosticsOptions: {
      validate: true,
      schemas: [],
      enableSchemaRequest: false,
      allowComments: true,
      trailingCommas: 'ignore'
    }
  },
  sql: {
    id: 'sql',
    extensions: ['.sql'],
    aliases: ['SQL', 'sql'],
    mimetypes: ['text/x-sql'],
    monarchTokensProvider: {
      defaultToken: '',
      tokenPostfix: '.sql',
      ignoreCase: true,
      brackets: [
        { open: '[', close: ']', token: 'delimiter.square' },
        { open: '(', close: ')', token: 'delimiter.parenthesis' }
      ],
      keywords: [
        'SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'IS', 'NULL',
        'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE',
        'TABLE', 'DROP', 'ALTER', 'INDEX', 'VIEW', 'JOIN', 'LEFT', 'RIGHT',
        'INNER', 'OUTER', 'ON', 'AS', 'ORDER', 'BY', 'GROUP', 'HAVING',
        'LIMIT', 'OFFSET', 'UNION', 'DISTINCT', 'COUNT', 'SUM', 'AVG',
        'MAX', 'MIN', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'ASC', 'DESC'
      ],
      operators: [
        '=', '>', '<', '<=', '>=', '<>', '!=', '+', '-', '*', '/', '%',
        '||', '&&', '!', 'LIKE', 'BETWEEN', 'EXISTS'
      ],
      symbols: /[=><!~&|+\-*\/\^%]+/,
      escapes: /\\(?:[abfnrtv\\"']|x[0-9A-Fa-f]{1,4}|u[0-9A-Fa-f]{4}|U[0-9A-Fa-f]{8})/,
      tokenizer: {
        root: [
          { include: '@comments' },
          { include: '@whitespace' },
          { include: '@strings' },
          [/[{}()\[\]]/, '@brackets'],
          [/@symbols/, {
            cases: {
              '@operators': 'operator',
              '@default': ''
            }
          }],
          [/[a-zA-Z_]\w*/, {
            cases: {
              '@keywords': 'keyword',
              '@default': 'identifier'
            }
          }],
          [/[;,.]/, 'delimiter'],
          [/[0-9]+/, 'number']
        ],
        whitespace: [
          [/\s+/, 'white']
        ],
        comments: [
          [/--+.*/, 'comment'],
          [/\/\*/, { token: 'comment.quote', bracket: '@open', next: '@comment' }]
        ],
        comment: [
          [/[^*/]+/, 'comment'],
          [/\*\//, { token: 'comment.quote', bracket: '@close', next: '@pop' }],
          [/[/*]/, 'comment']
        ],
        strings: [
          [/'/, { token: 'string', bracket: '@open', next: '@stringSingle' }],
          [/"/, { token: 'string', bracket: '@open', next: '@stringDouble' }]
        ],
        stringSingle: [
          [/[^']+/, 'string'],
          [/''/, 'string.escape'],
          [/'/, { token: 'string', bracket: '@close', next: '@pop' }]
        ],
        stringDouble: [
          [/[^"]+/, 'string'],
          [/""/, 'string.escape'],
          [/"/, { token: 'string', bracket: '@close', next: '@pop' }]
        ]
      }
    }
  },
  mustache: {
    id: 'mustache',
    extensions: ['.mustache', '.hbs', '.handlebars'],
    aliases: ['Mustache', 'Handlebars', 'mustache'],
    mimetypes: ['text/x-mustache-template'],
    monarchTokensProvider: {
      defaultToken: '',
      tokenPostfix: '',
      brackets: [
        { open: '{{', close: '}}', token: 'delimiter.curly' },
        { open: '{{{', close: '}}}', token: 'delimiter.curly' }
      ],
      start: 'root',
      tokenizer: {
        root: [
          [/\{\{\{/, { token: 'delimiter.curly', bracket: '@open', next: '@unescaped' }],
          [/\{\{/, { token: 'delimiter.curly', bracket: '@open', next: '@tag' }],
          [/[^{]+/, 'text'],
          [/\{/, 'text']
        ],
        tag: [
          [/\}\}/, { token: 'delimiter.curly', bracket: '@close', next: '@pop' }],
          [/\s+/, 'white'],
          [/#/, 'keyword', '@section'],
          [/\//, 'keyword', '@closeTag'],
          [/&/, 'keyword'],
          [/>/, 'keyword'],
          [/\w+/, 'variable']
        ],
        unescaped: [
          [/\}\}\}/, { token: 'delimiter.curly', bracket: '@close', next: '@pop' }],
          [/\w+/, 'variable']
        ],
        section: [
          [/\}\}/, { token: 'delimiter.curly', bracket: '@close', next: '@pop' }],
          [/\s+/, 'white'],
          [/\w+/, 'type']
        ],
        closeTag: [
          [/\}\}/, { token: 'delimiter.curly', bracket: '@close', next: '@pop' }],
          [/\s+/, 'white'],
          [/\w+/, 'type']
        ]
      }
    }
  },
  plaintext: {
    id: 'plaintext',
    extensions: ['.txt'],
    aliases: ['Plain Text', 'text'],
    mimetypes: ['text/plain']
  }
}

export function registerLanguage(
  monaco: typeof import('monaco-editor'),
  language: SupportedLanguage
): void {
  const config = languageMap[language]
  
  if (!monaco.languages.getLanguages().some(lang => lang.id === config.id)) {
    monaco.languages.register({
      id: config.id,
      extensions: config.extensions,
      aliases: config.aliases,
      mimetypes: config.mimetypes
    })
  }

  if (config.monarchTokensProvider) {
    monaco.languages.setMonarchTokensProvider(config.id, config.monarchTokensProvider)
  }
}

export function registerAllLanguages(monaco: typeof import('monaco-editor')): void {
  (Object.keys(languageMap) as SupportedLanguage[]).forEach(language => {
    registerLanguage(monaco, language)
  })
}

export function getLanguageFromField(fieldKey: string, _nodeType?: string): SupportedLanguage {
  const keyToLanguage: Record<string, SupportedLanguage> = {
    function: 'javascript',
    headers: 'json',
    body: 'json',
    data: 'json',
    query: 'sql',
    template: 'mustache',
    cases: 'json',
    payload: 'json'
  }
  
  return keyToLanguage[fieldKey] || 'plaintext'
}

export function setEditorOptions(language: SupportedLanguage): editor.IStandaloneEditorConstructionOptions {
  const baseOptions: editor.IStandaloneEditorConstructionOptions = {
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    lineNumbers: 'on',
    glyphMargin: false,
    folding: false,
    lineDecorationsWidth: 0,
    lineNumbersMinChars: 3,
    renderLineHighlight: 'line',
    scrollbar: {
      vertical: 'auto',
      horizontal: 'auto',
      verticalScrollbarSize: 10,
      horizontalScrollbarSize: 10
    },
    overviewRulerLanes: 0,
    hideCursorInOverviewRuler: true,
    overviewRulerBorder: false,
    automaticLayout: true,
    tabSize: 2,
    wordWrap: 'on',
    wrappingStrategy: 'advanced',
    padding: { top: 8, bottom: 8 }
  }

  const languageSpecificOptions: Record<SupportedLanguage, editor.IStandaloneEditorConstructionOptions> = {
    javascript: {
      ...baseOptions,
      formatOnPaste: true,
      formatOnType: true,
      suggestOnTriggerCharacters: true,
      quickSuggestions: {
        other: true,
        comments: false,
        strings: false
      }
    },
    json: {
      ...baseOptions,
      formatOnPaste: true,
      formatOnType: true,
      suggestOnTriggerCharacters: true,
      quickSuggestions: {
        other: true,
        comments: false,
        strings: false
      }
    },
    sql: {
      ...baseOptions,
      formatOnPaste: false,
      formatOnType: false,
      suggestOnTriggerCharacters: false,
      quickSuggestions: false
    },
    mustache: {
      ...baseOptions,
      formatOnPaste: false,
      formatOnType: false,
      suggestOnTriggerCharacters: false,
      quickSuggestions: false
    },
    plaintext: {
      ...baseOptions,
      formatOnPaste: false,
      formatOnType: false,
      suggestOnTriggerCharacters: false,
      quickSuggestions: false
    }
  }

  return languageSpecificOptions[language] || baseOptions
}
