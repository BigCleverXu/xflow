import type { editor } from 'monaco-editor'
import type { UpstreamNode } from '@/composables/useUpstreamNodes'

export interface DecorationMatch {
  nodeId: string
  label: string
  fullMatch: string
  propertyPart: string
  startColumn: number
  endColumn: number
  startLineNumber: number
  endLineNumber: number
}

const NODE_REF_REGEX = /"\{\{([a-zA-Z0-9_-]+)(\.[^}]+)?\}\}"/g

export function matchNodeRefs(
  content: string,
  nodeIdToLabel: Map<string, string>,
): DecorationMatch[] {
  const matches: DecorationMatch[] = []
  const lines = content.split('\n')

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
    const line = lines[lineIndex]
    const lineNumber = lineIndex + 1

    let match: RegExpExecArray | null
    NODE_REF_REGEX.lastIndex = 0

    while ((match = NODE_REF_REGEX.exec(line)) !== null) {
      const nodeId = match[1]
      const propertyPart = match[2] || ''
      const label = nodeIdToLabel.get(nodeId)

      if (!label) {
        continue
      }

      const fullMatch = match[0]
      const startColumn = match.index + 1
      const endColumn = startColumn + fullMatch.length

      matches.push({
        nodeId,
        label,
        fullMatch,
        propertyPart,
        startColumn,
        endColumn,
        startLineNumber: lineNumber,
        endLineNumber: lineNumber,
      })
    }
  }

  return matches
}

export function createInlineDecoration(
  match: DecorationMatch,
): editor.IModelDeltaDecoration {
  return {
    range: {
      startLineNumber: match.startLineNumber,
      startColumn: match.startColumn,
      endLineNumber: match.endLineNumber,
      endColumn: match.endColumn,
    },
    options: {
      inlineClassName: 'node-ref-decoration',
      hoverMessage: { value: `节点: ${match.label}${match.propertyPart}` },
    },
  }
}

export function createNodeRefDecorations(
  matches: DecorationMatch[],
): editor.IModelDeltaDecoration[] {
  return matches.map(createInlineDecoration)
}

export function updateNodeRefDecorations(
  editorInstance: editor.IStandaloneCodeEditor,
  decorations: string[],
  newDecorations: editor.IModelDeltaDecoration[],
): string[] {
  return editorInstance.deltaDecorations(decorations, newDecorations)
}

export function buildNodeIdToLabelMap(
  nodes: UpstreamNode[],
): Map<string, string> {
  const map = new Map<string, string>()
  for (const node of nodes) {
    map.set(node.id, node.label)
  }
  return map
}
