export function generateNodeId(nodeType: string): string {
  const uuid = crypto.randomUUID().replace(/-/g, '')
  return `${nodeType}-${uuid}`
}
