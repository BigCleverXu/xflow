# Checklist

- [x] generateNodeId utility function created in src/utils/idUtils.ts
- [x] generateNodeId returns format `{nodeType}-{uuid}`
- [x] createDefaultFlowData uses generateNodeId for start node ID
- [x] createDefaultFlowData uses generateNodeId for end node ID
- [x] createNodeConfig adds id field with generateNodeId(nodeType)
- [x] handleCopySelected uses generateNodeId for copied node IDs
- [x] Existing tests pass with new ID format
- [x] Lint passes
- [x] Typecheck passes
