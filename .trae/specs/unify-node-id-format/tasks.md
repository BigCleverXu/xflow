# Tasks

- [x] Task 1: Create unified node ID generation utility function
  - [x] SubTask 1.1: Add uuid dependency to frontend package.json (if not present)
  - [x] SubTask 1.2: Create generateNodeId utility function in src/utils/idUtils.ts
  - [x] SubTask 1.3: Export generateNodeId from the utils module

- [x] Task 2: Update createDefaultFlowData to use unified ID format
  - [x] SubTask 2.1: Import generateNodeId in flowUtils.ts
  - [x] SubTask 2.2: Replace start-node-${toMillis()} with generateNodeId('start-node')
  - [x] SubTask 2.3: Replace end-node-${toMillis()} with generateNodeId('end-node')

- [x] Task 3: Update createNodeConfig to use unified ID format
  - [x] SubTask 3.1: Import generateNodeId in useNodeLibrary.ts
  - [x] SubTask 3.2: Add id field to node config using generateNodeId(nodeType)

- [x] Task 4: Update handleCopySelected to use unified ID format
  - [x] SubTask 4.1: Import generateNodeId in useFlowActions.ts
  - [x] SubTask 4.2: Replace `${node.id}-copy-${toMillis()}` with generateNodeId(node.type)

- [x] Task 5: Verify existing tests and update if needed
  - [x] SubTask 5.1: Check tests in tests/utils/flowUtils.test.ts
  - [x] SubTask 5.2: Update any hardcoded node ID expectations

- [x] Task 6: Run lint and typecheck to verify code quality
