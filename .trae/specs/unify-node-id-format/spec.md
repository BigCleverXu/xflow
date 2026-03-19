# Unified Node ID Generation Format Spec

## Why
Currently, the system has inconsistent ID generation formats:
- Start/End nodes use timestamp format: `start-node-1773404498102`
- Other nodes do not have consistent ID generation when created
- This inconsistency makes node identification unreliable and debugging difficult

## What Changes
- Introduce a unified ID generation format: `{nodeType}-uuid`
- All nodes (start, end, http, condition, switch, delay, serialize, deserialize) will follow this pattern
- Example: `start-node-550e8400-e29b-41d4-a716-446655440000`

## Impact
- Affected files:
  - `src/utils/flowUtils.ts` - createDefaultFlowData function
  - `src/composables/useNodeLibrary.ts` - createNodeConfig function
  - `src/composables/useFlowActions.ts` - handleCopySelected function
- Backend node executors may need updates if they reference node IDs

## ADDED Requirements

### Requirement: Unified Node ID Generator
The system SHALL provide a utility function `generateNodeId(nodeType: string)` that generates IDs in the format `{nodeType}-uuid`.

#### Scenario: Generate start node ID
- **WHEN** `generateNodeId('start-node')` is called
- **THEN** returns a string matching pattern `start-node-{uuid}`

#### Scenario: Generate http node ID
- **WHEN** `generateNodeId('http-node')` is called
- **THEN** returns a string matching pattern `http-node-{uuid}`

### Requirement: Default Flow Data Creation
The system SHALL use the unified ID format when creating default start and end nodes.

### Requirement: New Node Creation
The system SHALL use the unified ID format when creating new nodes via drag-drop.

### Requirement: Node Copy Operation
The system SHALL use the unified ID format when copying nodes.

## MODIFIED Requirements

### Requirement: Existing Node ID Format
**BREAKING**: All node IDs must follow the pattern `{nodeType}-{uuid}` where uuid is a valid v4 UUID string.

### Requirement: Start Node ID
- **WHEN** a workflow is created with default data
- **THEN** the start node ID follows format `start-node-{uuid}`

### Requirement: End Node ID
- **WHEN** a workflow is created with default data
- **THEN** the end node ID follows format `end-node-{uuid}`
