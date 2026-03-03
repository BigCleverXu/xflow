# Node Library Configuration Centralization Spec

## Why

Currently, node data is registered directly in code files (index.ts for each node type) using `nodeRegistry.registerNode()`. This 分散 registration makes it difficult to get an overview of all available nodes, leads to potential duplicate registrations, and makes maintenance harder. Centralizing node configuration will improve maintainability and provide a single source of truth for node definitions.

## What Changes

- Create a centralized node configuration file `src/config/nodeLibrary.ts` containing all node definitions
- Define node categories, node types, and their associated metadata (view, model, category, description, outputDataType) in one place
- Refactor node registration in individual node files to use the centralized configuration
- Ensure no duplicate node type registrations
- Add helper functions for node lookup and filtering

## Impact

- Affected specs: This builds upon the centralized-config-management spec
- Affected code:
  - `src/nodes/base/index.ts` - refactor to use centralized config
  - `src/nodes/output/index.ts` - refactor to use centralized config
  - `src/nodes/logic/index.ts` - refactor to use centralized config
  - `src/nodes/registry.ts` - update to load from config file
  - `src/config/nodeLibrary.ts` (new file)

## ADDED Requirements

### Requirement: Centralized Node Configuration

The system SHALL provide a single configuration file that defines all available nodes in the workflow.

#### Scenario: Node Configuration Structure

- **WHEN** the application loads
- **THEN** all nodes SHALL be loaded from `src/config/nodeLibrary.ts`
- **AND** each node SHALL contain: type, category, description, outputDataType
- **AND** view and model references SHALL be imported and registered

### Requirement: Node Category Configuration

The system SHALL define all node categories in the centralized configuration.

#### Scenario: Category Definition

- **WHEN** node categories are needed
- **THEN** categories SHALL include: id, name, color, order
- **AND** categories SHALL be: start, end, custom, logic, output

### Requirement: Conflict Detection

The system SHALL prevent duplicate node type registrations.

#### Scenario: Duplicate Node Type

- **WHEN** a node type is registered more than once
- **AND** the registration is intentional (same type from multiple sources)
- **THEN** the system SHALL log a warning and skip duplicate registration

## MODIFIED Requirements

### Requirement: Node Registration

Existing node registration code SHALL be modified to use centralized configuration.

- Node view and model imports remain in their respective files
- Registration calls in index.ts files SHALL be replaced with a bulk registration from config
- Or registration calls SHALL be simplified to reference centralized config

## REMOVED Requirements

### Requirement: Inline Node Registration

Inline `nodeRegistry.registerNode()` calls in individual node index files SHALL be removed or simplified.

**Reason**:分散 registration makes it hard to maintain an overview of available nodes.

**Migration**: Use centralized node configuration file for registration.
